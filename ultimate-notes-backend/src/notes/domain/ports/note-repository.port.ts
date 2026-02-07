import { Note } from '../entities/note.entity';

export interface NoteRepositoryPort {
  save(note: Note): Promise<Note>;
  findAll(filter?: any): Promise<Note[]>; // 👈 Permitir filtro
  findById(id: string): Promise<Note | null>;
  update(id: string, title: string, content: string, tags: string[]): Promise<Note | null>;
  delete(id: string): Promise<void>;
}