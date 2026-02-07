export interface AiServicePort {
  summarize(content: string): Promise<string>;
  generateQuiz(content: string): Promise<string>; // 👈 Nuevo método
}