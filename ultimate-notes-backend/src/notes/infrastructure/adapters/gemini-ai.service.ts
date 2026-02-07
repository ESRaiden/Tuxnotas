import { Injectable } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { AiServicePort } from '../../domain/ports/ai-service.port';

@Injectable()
export class GeminiAiService implements AiServicePort {
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY || 'AIzaSyCkR3fl_fFKT4PbrDNWR8i1AjuW6QT9kdI'; 
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  }

  async summarize(content: string): Promise<string> {
    const prompt = `
      Actúa como un profesor experto. Resume la siguiente nota de estudio.
      Usa formato Markdown limpio.
      Usa Negritas para conceptos clave.
      Usa listas con viñetas para enumerar.
      No uses títulos grandes (h1), empieza directo con el contenido.
      
      Nota: "${content}"
    `;
    const result = await this.model.generateContent(prompt);
    return (await result.response).text();
  }

  // 👇 AQUÍ ESTÁ LA MAGIA PARA EL KAHOOT
  async generateQuiz(content: string): Promise<string> {
    const prompt = `
      Basado en el siguiente texto, genera un examen de 5 preguntas.
      IMPORTANTE: Tu respuesta debe ser ESTRICTAMENTE un objeto JSON válido (sin markdown, sin bloques de código \`\`\`).
      
      La estructura debe ser un Array de objetos con este formato exacto:
      [
        {
          "question": "¿Pregunta?",
          "options": ["Opción A", "Opción B", "Opción C", "Opción D"],
          "answer": "La opción correcta exacta (debe coincidir textualmente con una de las options)"
        }
      ]

      Texto base: "${content}"
    `;

    const result = await this.model.generateContent(prompt);
    const text = (await result.response).text();
    
    // Limpieza: A veces Gemini pone ```json ... ```, hay que quitarlo
    const cleanJson = text.replace(/```json|```/g, '').trim();
    
    return cleanJson;
  }
}