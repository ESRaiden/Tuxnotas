import { Inject, Injectable } from '@nestjs/common';
import type { NoteRepositoryPort } from '../../domain/ports/note-repository.port';
// 👇 CORRECCIÓN CRÍTICA: Importar de 'entities', NO de 'schemas'
import { Note } from '../../domain/entities/note.entity'; 

@Injectable()
export class GetNotesUseCase {
  constructor(
    @Inject('NoteRepositoryPort')
    private readonly noteRepository: NoteRepositoryPort,
  ) {}

  async execute(userId: string, teamId?: string): Promise<Note[]> {
    let filter = {};

    if (teamId) {
      filter = { teamId };
    } else {
      filter = { userId, teamId: null };
    }

    return this.noteRepository.findAll(filter);
  }
}