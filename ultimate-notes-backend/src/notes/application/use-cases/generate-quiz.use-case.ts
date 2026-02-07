import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { NoteRepositoryPort } from '../../domain/ports/note-repository.port';
import type { AiServicePort } from '../../domain/ports/ai-service.port';

@Injectable()
export class GenerateQuizUseCase {
  constructor(
    @Inject('NoteRepositoryPort') private readonly noteRepository: NoteRepositoryPort,
    @Inject('AiServicePort') private readonly aiService: AiServicePort,
  ) {}

  async execute(noteId: string): Promise<string> {
    const note = await this.noteRepository.findById(noteId);
    if (!note) throw new NotFoundException('Nota no encontrada');

    return await this.aiService.generateQuiz(note.content);
  }
}