import { Inject, Injectable } from '@nestjs/common';
// 👇 LA CLAVE: Agregar "type" aquí para que TypeScript no se queje
import type { NoteRepositoryPort } from '../../domain/ports/note-repository.port';

@Injectable()
export class UpdateNoteUseCase {
  constructor(
    @Inject('NoteRepositoryPort') 
    private readonly noteRepository: NoteRepositoryPort
  ) {}

  async execute(id: string, title: string, content: string, tags: string[]) {
    return this.noteRepository.update(id, title, content, tags);
  }
}