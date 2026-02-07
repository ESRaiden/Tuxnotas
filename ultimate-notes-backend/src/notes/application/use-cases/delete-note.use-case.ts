import { Inject, Injectable } from '@nestjs/common';
// 👇 LA CLAVE: Agregar "type" aquí también
import type { NoteRepositoryPort } from '../../domain/ports/note-repository.port';

@Injectable()
export class DeleteNoteUseCase {
  constructor(
    @Inject('NoteRepositoryPort') 
    private readonly noteRepository: NoteRepositoryPort
  ) {}

  async execute(id: string) {
    return this.noteRepository.delete(id);
  }
}