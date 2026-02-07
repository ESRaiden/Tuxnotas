import { useEffect, useState, type FormEvent } from 'react';
import ReactMarkdown from 'react-markdown';
import Login from './Login';

// --- TIPOS DE DATOS ---
interface Note { 
  id: string; 
  title: string; 
  content: string; 
  tags: string[]; 
  createdAt?: string; 
  userId: string;
  teamId?: string;
}

interface Team { 
  id: string; 
  name: string; 
  inviteCode: string; 
  owner: string; 
}

interface User {
  id: string;
  name: string;
  email: string;
  _id?: string; // Para compatibilidad con versiones anteriores
}

interface QuizQuestion { 
  question: string; 
  options: string[]; 
  answer: string; 
}

interface AIResult { 
  type: 'summary' | 'quiz' | null; 
  content: string | QuizQuestion[]; 
}

interface Notification { 
  show: boolean; 
  message: string; 
  type: 'success' | 'error'; 
}

// --- COMPONENTES UI AUXILIARES ---
const Loader = ({ message }: { message: string }) => (
  <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/60 backdrop-blur-lg animate-in fade-in">
    <div className="h-16 w-16 animate-spin rounded-full border-t-4 border-l-4 border-blue-500 border-transparent"></div>
    <p className="mt-4 text-white font-bold tracking-widest uppercase">{message}</p>
  </div>
);

const Toast = ({ notification, onClose }: { notification: Notification; onClose: () => void }) => {
  useEffect(() => { if (notification.show) setTimeout(onClose, 3000); }, [notification.show]);
  if (!notification.show) return null;
  return (
    <div className={`fixed bottom-8 right-8 z-[70] px-6 py-4 rounded-xl shadow-2xl text-white font-bold animate-in slide-in-from-right ${notification.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`}>
      {notification.message}
    </div>
  );
};

// --- APP PRINCIPAL ---
function App() {
  // 🔐 Auth State
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<User | null>(JSON.parse(localStorage.getItem('user') || 'null'));

  // 🗂️ Data State
  const [notes, setNotes] = useState<Note[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  
  // 🎨 UI State
  const [currentView, setCurrentView] = useState<'personal' | string>('personal');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState({ active: false, message: '' });
  const [notification, setNotification] = useState<Notification>({ show: false, message: '', type: 'success' });
  
  // 📦 Modals State
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [teamModalMode, setTeamModalMode] = useState<'create' | 'join'>('create');
  const [aiResult, setAiResult] = useState<AIResult>({ type: null, content: '' });

  // 📝 Forms State
  const [noteForm, setNoteForm] = useState({ title: '', content: '', tags: '' });
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [teamForm, setTeamForm] = useState({ name: '', code: '' });

  // Helpers
  const showToast = (msg: string, type: 'success' | 'error') => setNotification({ show: true, message: msg, type });
  const startLoading = (msg: string) => setLoading({ active: true, message: msg });
  const stopLoading = () => setLoading({ active: false, message: '' });

  // --- SAFE ID GETTER ---
  // Esta función nos asegura obtener el ID sin importar si es 'id' o '_id'
  const getUserId = () => {
    if (!user) return null;
    return user.id || (user as any)._id || null;
  };

  // --- AUTO-FIX SESSION ---
  useEffect(() => {
    // Si hay token pero el usuario no tiene ID válido, forzamos logout para limpiar basura
    if (token && user && !getUserId()) {
        console.error("🚨 USUARIO CORRUPTO DETECTADO. LIMPIANDO SESIÓN...");
        localStorage.clear();
        setToken(null);
        setUser(null);
        window.location.reload(); // Recarga la página para empezar de cero
    }
  }, [token, user]);
  

  // --- API CALLS ---

  const fetchNotes = async () => {
    const userId = getUserId();
    if (!userId) return;

    startLoading("Sincronizando...");
    try {
      let query = `userId=${userId}`;
      if (currentView !== 'personal') {
        query = `userId=${userId}&teamId=${currentView}`;
      }
      
      const res = await fetch(`http://localhost:3000/notes?${query}`);
      const data = await res.json();
      setNotes(Array.isArray(data) ? data : []);
    } catch (e) { showToast("Error cargando notas", "error"); }
    finally { stopLoading(); }
  };

  const fetchTeams = async () => {
    const userId = getUserId();
    if (!userId) return;

    try {
      const res = await fetch(`http://localhost:3000/teams?userId=${userId}`);
      const data = await res.json();
      setTeams(Array.isArray(data) ? data : []);
    } catch (e) { console.error("Error cargando equipos", e); }
  };

  useEffect(() => {
    if (token && user) {
      fetchTeams();
      fetchNotes();
    }
  }, [token, currentView]); 

  // --- HANDLERS EQUIPOS ---

  const handleTeamSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const userId = getUserId();
    
    // DEBUG: Ver por qué falla
    if (!userId) {
        alert("Error de sesión: No se encuentra el ID del usuario. Por favor cierra sesión y vuelve a entrar.");
        return;
    }

    startLoading(teamModalMode === 'create' ? "Creando grupo..." : "Uniéndose...");
    const endpoint = teamModalMode === 'create' ? 'create' : 'join';
    const body = teamModalMode === 'create' 
      ? { name: teamForm.name, userId: userId } 
      : { code: teamForm.code, userId: userId };

    try {
      console.log("Enviando a equipos:", body); // DEBUG LOG

      const res = await fetch(`http://localhost:3000/teams/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.message || "Error en equipos");
      
      showToast(teamModalMode === 'create' ? "¡Grupo creado!" : "¡Te uniste al grupo!", "success");
      await fetchTeams(); 
      setIsTeamModalOpen(false);
      setTeamForm({ name: '', code: '' });
      
      if (teamModalMode === 'create' && (data.id || data._id)) {
        setCurrentView(data.id || data._id);
      }
    } catch (e: any) { 
        console.error(e);
        showToast(e.message, "error"); 
    }
    finally { stopLoading(); }
  };

  // --- HANDLERS NOTAS ---

  const handleNoteSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const userId = getUserId();

    if (!userId) {
        alert("Error de sesión: No se encuentra el ID del usuario. Por favor cierra sesión y vuelve a entrar.");
        return;
    }
    
    startLoading("Guardando...");
    
    // Preparar datos
    const url = editingNoteId ? `http://localhost:3000/notes/${editingNoteId}` : 'http://localhost:3000/notes';
    const method = editingNoteId ? 'PUT' : 'POST';
    
    const payload = {
      title: noteForm.title,
      content: noteForm.content,
      tags: noteForm.tags.split(',').map(t => t.trim()).filter(t => t),
      userId: userId, 
      teamId: currentView === 'personal' ? undefined : currentView 
    };

    try {
      console.log("Enviando nota:", payload); // DEBUG LOG

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message || "Error del servidor");
      }
      
      await fetchNotes();
      setIsNoteModalOpen(false);
      setNoteForm({ title: '', content: '', tags: '' });
      setEditingNoteId(null);
      showToast("Nota guardada", "success");
    } catch (e: any) { 
        console.error(e);
        showToast("Error al guardar: " + e.message, "error"); 
    }
    finally { stopLoading(); }
  };

  const handleDeleteNote = async (id: string) => {
    if (!confirm("¿Borrar nota permanentemente?")) return;
    try {
        await fetch(`http://localhost:3000/notes/${id}`, { method: 'DELETE' });
        setNotes(prev => prev.filter(n => n.id !== id));
        showToast("Nota eliminada", "success");
    } catch (e) { showToast("Error al eliminar", "error"); }
  };

  // --- HANDLERS IA Y PDF ---

  const handleAIAction = async (noteId: string, action: 'summarize' | 'quiz') => {
    startLoading(action === 'summarize' ? "Resumiendo..." : "Generando Quiz...");
    try {
      const res = await fetch(`http://localhost:3000/notes/${noteId}/${action}`, { method: 'POST' });
      const data = await res.json();
      let content: any = '';

      if (action === 'quiz') {
         try {
            content = typeof data.quiz === 'string' ? JSON.parse(data.quiz) : data.quiz;
            if (!Array.isArray(content) || content.length === 0) throw new Error("Quiz vacío");
         } catch (e) { throw new Error("Formato de quiz inválido"); }
      } else {
         content = data.summary || data.text || "";
         if (!content && typeof data === 'string') content = data;
      }
      setAiResult({ type: action === 'summarize' ? 'summary' : 'quiz', content });
    } catch (e) { showToast("Error de IA", "error"); }
    finally { stopLoading(); }
  };

  const handleDownloadPdf = async (noteId: string, title: string) => {
    startLoading("Generando PDF...");
    try {
      const res = await fetch(`http://localhost:3000/notes/${noteId}/pdf`);
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `Nota-${title.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(a); a.click(); a.remove();
      showToast("PDF descargado", "success");
    } catch (error) { showToast("Error al generar PDF", "error"); } 
    finally { stopLoading(); }
  };

  // --- VISTA DE LOGIN ---
  if (!token) {
    return (
      <>
        <Toast notification={notification} onClose={() => setNotification({ ...notification, show: false })} />
        <Login onLoginSuccess={(t, u) => { 
            // Normalización CRÍTICA del ID
            const userWithId = { ...u, id: u.id || (u as any)._id }; 
            
            console.log("Guardando usuario:", userWithId); // DEBUG

            localStorage.setItem('token', t);
            localStorage.setItem('user', JSON.stringify(userWithId));
            setToken(t); 
            setUser(userWithId); 
        }} />
      </>
    );
  }

  // --- UI PRINCIPAL ---
  const currentTeam = teams.find(t => t.id === currentView || (t as any)._id === currentView);

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-800 overflow-hidden">
      {loading.active && <Loader message={loading.message} />}
      <Toast notification={notification} onClose={() => setNotification({ ...notification, show: false })} />

      {/* 🟦 SIDEBAR */}
      <aside className="w-20 bg-slate-900 flex flex-col items-center py-6 gap-4 z-20 shadow-xl">
        <button 
          onClick={() => setCurrentView('personal')}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 font-bold text-xl mb-4 border-2 ${currentView === 'personal' ? 'bg-blue-600 text-white border-blue-400 shadow-[0_0_15px_rgba(37,99,235,0.5)]' : 'bg-slate-800 text-slate-400 border-transparent hover:bg-slate-700'}`}
          title="Mis Notas Personales"
        >
          👤
        </button>
        
        <div className="w-8 h-[1px] bg-slate-700 mb-2"></div>

        <div className="flex-1 flex flex-col gap-3 overflow-y-auto w-full items-center scrollbar-hide">
          {teams.map(team => (
            <button
              key={team.id || (team as any)._id}
              onClick={() => setCurrentView(team.id || (team as any)._id)}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 font-bold text-sm border-2 ${currentView === (team.id || (team as any)._id) ? 'bg-indigo-600 text-white border-indigo-400 shadow-lg scale-110' : 'bg-slate-800 text-slate-300 border-transparent hover:bg-slate-700 hover:rounded-2xl'}`}
              title={team.name}
            >
              {team.name.substring(0, 2).toUpperCase()}
            </button>
          ))}
        </div>

        <button onClick={() => setIsTeamModalOpen(true)} className="w-12 h-12 rounded-full bg-slate-800 text-emerald-500 hover:bg-emerald-500 hover:text-white transition flex items-center justify-center text-2xl font-light mb-4">
          +
        </button>
      </aside>

      {/* ⬜ ÁREA PRINCIPAL */}
      <main className="flex-1 flex flex-col h-full relative">
        <header className="px-8 py-6 bg-white border-b border-slate-100 flex justify-between items-center shadow-sm">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
              {currentView === 'personal' ? 'Mis Notas' : currentTeam?.name}
              {currentView !== 'personal' && <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-md font-mono select-all cursor-pointer" title="Click para copiar" onClick={() => { navigator.clipboard.writeText(currentTeam?.inviteCode || ''); showToast("Código copiado", "success"); }}>CODE: {currentTeam?.inviteCode}</span>}
            </h1>
            <p className="text-slate-500 font-medium text-sm">
              {currentView === 'personal' ? 'Espacio privado' : `${currentTeam?.name || 'Equipo'} - Espacio colaborativo`}
            </p>
          </div>
          
          <div className="flex gap-4">
            <input 
              className="bg-slate-100 px-4 py-2 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500/20 w-64 transition"
              placeholder="Buscar..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
            <button onClick={() => { setEditingNoteId(null); setNoteForm({title:'', content:'', tags:''}); setIsNoteModalOpen(true); }} className="bg-slate-900 text-white px-6 py-2 rounded-xl font-bold hover:bg-blue-600 transition shadow-lg flex items-center gap-2">
              <span>+</span> Nueva Nota
            </button>
            <button onClick={() => { localStorage.clear(); window.location.reload(); }} className="text-red-500 font-bold text-xs hover:bg-red-50 px-3 rounded-lg transition border border-transparent hover:border-red-100">
              SALIR
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 bg-slate-50">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {notes.filter(n => n.title.toLowerCase().includes(searchTerm.toLowerCase()) || n.content.toLowerCase().includes(searchTerm.toLowerCase())).map(note => (
              <div key={note.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition group relative flex flex-col justify-between min-h-[200px]">
                 
                 <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition z-10">
                    <button onClick={() => { setEditingNoteId(note.id); setNoteForm({title: note.title, content: note.content, tags: note.tags.join(', ')}); setIsNoteModalOpen(true); }} className="p-2 bg-slate-50 hover:bg-blue-50 text-slate-400 hover:text-blue-600 rounded-full transition">✏️</button>
                    <button onClick={() => handleDeleteNote(note.id)} className="p-2 bg-slate-50 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-full transition">🗑️</button>
                 </div>

                 <div>
                    <h3 className="font-bold text-xl mb-2 text-slate-800 pr-16 leading-tight">{note.title}</h3>
                    <p className="text-slate-500 text-sm line-clamp-3 mb-4 leading-relaxed">{note.content}</p>
                    <div className="flex flex-wrap gap-2 mb-4">
                        {note.tags.map((t, i) => <span key={i} className="text-[10px] bg-blue-50 text-blue-600 px-2 py-1 rounded-md font-bold uppercase tracking-wide">#{t}</span>)}
                    </div>
                 </div>

                 <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-50 mt-auto">
                    <button onClick={() => handleDownloadPdf(note.id, note.title)} className="flex flex-col items-center p-2 rounded-lg hover:bg-slate-50 group/btn">
                        <span className="text-lg group-hover/btn:scale-110 transition">📄</span>
                        <span className="text-[10px] font-bold text-slate-400 mt-1">PDF</span>
                    </button>
                    <button onClick={() => handleAIAction(note.id, 'summarize')} className="flex flex-col items-center p-2 rounded-lg hover:bg-slate-50 group/btn">
                        <span className="text-lg group-hover/btn:scale-110 transition">🧠</span>
                        <span className="text-[10px] font-bold text-slate-400 mt-1">Resumir</span>
                    </button>
                    <button onClick={() => handleAIAction(note.id, 'quiz')} className="flex flex-col items-center p-2 rounded-lg hover:bg-slate-50 group/btn">
                        <span className="text-lg group-hover/btn:scale-110 transition">🎮</span>
                        <span className="text-[10px] font-bold text-slate-400 mt-1">Jugar</span>
                    </button>
                 </div>
              </div>
            ))}
          </div>
          
          {notes.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-slate-300 opacity-50">
               <div className="text-6xl mb-4 grayscale">📝</div>
               <p className="text-xl font-bold">No hay notas en este espacio</p>
               <button onClick={() => setIsNoteModalOpen(true)} className="mt-4 text-blue-500 font-bold hover:underline">Crear la primera</button>
            </div>
          )}
        </div>
      </main>

      {/* --- MODALES --- */}
      {isNoteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-3xl p-8 shadow-2xl animate-in zoom-in-95">
             <h2 className="text-2xl font-black mb-6 text-slate-800">{editingNoteId ? 'Editar' : 'Crear'} Nota {currentView !== 'personal' ? 'de Equipo' : ''}</h2>
             <form onSubmit={handleNoteSubmit} className="space-y-4">
                <input required placeholder="Título" className="w-full p-4 bg-slate-50 rounded-xl font-bold outline-none border-2 border-transparent focus:border-blue-500 transition" value={noteForm.title} onChange={e => setNoteForm({...noteForm, title: e.target.value})} />
                <textarea required placeholder="Escribe algo genial..." rows={8} className="w-full p-4 bg-slate-50 rounded-xl outline-none border-2 border-transparent focus:border-blue-500 resize-none transition leading-relaxed" value={noteForm.content} onChange={e => setNoteForm({...noteForm, content: e.target.value})} />
                <input placeholder="Tags (separados por coma)" className="w-full p-4 bg-slate-50 rounded-xl outline-none border-2 border-transparent focus:border-blue-500 transition" value={noteForm.tags} onChange={e => setNoteForm({...noteForm, tags: e.target.value})} />
                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setIsNoteModalOpen(false)} className="flex-1 p-4 font-bold text-slate-500 hover:bg-slate-100 rounded-xl transition">Cancelar</button>
                  <button className="flex-1 p-4 font-bold bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-lg transition">Guardar</button>
                </div>
             </form>
          </div>
        </div>
      )}

      {isTeamModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl animate-in zoom-in-95">
             <div className="flex gap-2 mb-6 bg-slate-100 p-1 rounded-xl">
               <button type="button" onClick={() => setTeamModalMode('create')} className={`flex-1 py-2 rounded-lg font-bold text-sm transition ${teamModalMode === 'create' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}>Crear Grupo</button>
               <button type="button" onClick={() => setTeamModalMode('join')} className={`flex-1 py-2 rounded-lg font-bold text-sm transition ${teamModalMode === 'join' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}>Unirse con Código</button>
             </div>
             
             <form onSubmit={handleTeamSubmit} className="space-y-4">
                {teamModalMode === 'create' ? (
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase ml-2">Nombre del Proyecto</label>
                    <input required placeholder="Ej: Proyecto Física" className="w-full p-4 bg-slate-50 rounded-xl font-bold outline-none border-2 border-transparent focus:border-indigo-500 transition" value={teamForm.name} onChange={e => setTeamForm({...teamForm, name: e.target.value})} />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase ml-2">Código de Invitación</label>
                    <input required placeholder="Ej: A7X-99" className="w-full p-4 bg-slate-50 rounded-xl font-bold outline-none border-2 border-transparent focus:border-indigo-500 uppercase tracking-widest text-center transition" value={teamForm.code} onChange={e => setTeamForm({...teamForm, code: e.target.value})} />
                  </div>
                )}
                
                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setIsTeamModalOpen(false)} className="flex-1 p-4 font-bold text-slate-500 hover:bg-slate-100 rounded-xl transition">Cancelar</button>
                  <button type="submit" className="flex-1 p-4 font-bold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 shadow-lg transition">{teamModalMode === 'create' ? 'Crear' : 'Unirse'}</button>
                </div>
             </form>
          </div>
        </div>
      )}

      {/* --- MODAL RESULTADOS IA --- */}
      {aiResult.type && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-4xl max-h-[85vh] rounded-[2rem] shadow-2xl flex flex-col relative overflow-hidden animate-in zoom-in-95">
             <div className="p-8 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                <h2 className="text-3xl font-black text-slate-800 flex items-center gap-3">
                    <span className="text-4xl">{aiResult.type === 'summary' ? '🧠' : '🎮'}</span>
                    {aiResult.type === 'summary' ? 'Resumen Inteligente' : 'Quiz Generado'}
                </h2>
                <button onClick={() => setAiResult({ type: null, content: '' })} className="p-3 bg-white hover:bg-slate-200 rounded-full font-bold transition shadow-sm">✕</button>
             </div>
             
             <div className="flex-1 overflow-y-auto p-8 prose prose-slate max-w-none custom-scrollbar">
                {aiResult.type === 'summary' ? (
                    <ReactMarkdown>{aiResult.content as string}</ReactMarkdown>
                ) : (
                    <div className="space-y-6">
                        {(aiResult.content as QuizQuestion[]).map((q, i) => (
                            <div key={i} className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                                <h3 className="font-bold text-lg mb-4 text-slate-800">{i + 1}. {q.question}</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {q.options.map((opt, idx) => (
                                        <div key={idx} className={`p-4 rounded-xl text-sm font-medium ${opt === q.answer ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-white text-slate-600 border border-slate-200'}`}>
                                            {opt}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
             </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;