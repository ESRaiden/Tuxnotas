import { Inject, Injectable } from '@nestjs/common';
import type { NoteRepositoryPort } from '../../domain/ports/note-repository.port';
import { Note } from '../../infrastructure/schemas/note.schema'; // Ojo: Importamos Schema aquí para el tipo de retorno

@Injectable()
export class CreateNoteUseCase {
  constructor(
    @Inject('NoteRepositoryPort')
    private readonly noteRepository: NoteRepositoryPort,
  ) {}

  async execute(title: string, content: string, tags: string[], userId: string, teamId?: string): Promise<any> {
    const newNote: any = {
      title,
      content,
      tags,
      userId,
      teamId: teamId || null,
      createdAt: new Date(),
      updatedAt: new Date(), // 👈 Agregamos esto para satisfacer a TypeScript
    };
    
    // El repositorio espera una Entidad, pero Mongoose es flexible.
    // Al usar 'any' arriba, evitamos conflictos de tipos estrictos en la creación.
    return this.noteRepository.save(newNote);
  }
}