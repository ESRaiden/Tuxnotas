import { useState } from 'react';

interface LoginProps {
  onLoginSuccess: (token: string, user: any) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const endpoint = isRegister ? 'register' : 'login';
    
    try {
      const res = await fetch(`http://localhost:3000/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'Error en autenticación');

      if (isRegister) {
        // Si se registró, autologin o pedir login
        setIsRegister(false);
        setError('¡Cuenta creada! Ahora inicia sesión.');
      } else {
        // Login exitoso
        onLoginSuccess(data.access_token, data.user);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
      <div className="bg-white rounded-3xl p-8 md:p-12 shadow-2xl w-full max-w-md animate-in fade-in zoom-in duration-500">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black text-slate-900 mb-2">Tux<span className="text-blue-600">Notes</span></h1>
          <p className="text-slate-500 font-medium">{isRegister ? 'Crea tu cuenta gratis' : 'Bienvenido de nuevo'}</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold border border-red-100 animate-pulse">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase ml-2">Nombre</label>
              <input required className="w-full p-4 bg-slate-50 rounded-xl border-2 border-slate-100 focus:border-blue-500 outline-none font-bold" 
                value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Tu nombre" />
            </div>
          )}
          
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase ml-2">Email</label>
            <input required type="email" className="w-full p-4 bg-slate-50 rounded-xl border-2 border-slate-100 focus:border-blue-500 outline-none font-bold" 
              value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="correo@ejemplo.com" />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 uppercase ml-2">Contraseña</label>
            <input required type="password" className="w-full p-4 bg-slate-50 rounded-xl border-2 border-slate-100 focus:border-blue-500 outline-none font-bold" 
              value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} placeholder="••••••••" />
          </div>

          <button disabled={loading} className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-500/30 transition-all active:scale-95">
            {loading ? 'Procesando...' : (isRegister ? 'Crear Cuenta' : 'Entrar')}
          </button>
        </form>

        <div className="mt-8 text-center">
          <button onClick={() => { setIsRegister(!isRegister); setError(''); }} className="text-slate-500 font-bold hover:text-blue-600 transition">
            {isRegister ? '¿Ya tienes cuenta? Inicia Sesión' : '¿No tienes cuenta? Regístrate'}
          </button>
        </div>
      </div>
    </div>
  );
}