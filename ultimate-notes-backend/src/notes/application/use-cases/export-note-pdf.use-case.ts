import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { NoteRepositoryPort } from '../../domain/ports/note-repository.port';
import type { PdfGeneratorPort } from '../../domain/ports/pdf-generator.port';

@Injectable()
export class ExportNotePdfUseCase {
  constructor(
    @Inject('NoteRepositoryPort') private readonly noteRepository: NoteRepositoryPort,
    @Inject('PdfGeneratorPort') private readonly pdfGenerator: PdfGeneratorPort,
  ) {}

  async execute(noteId: string): Promise<Buffer> {
    // 1. Buscamos la nota
    const note = await this.noteRepository.findById(noteId);
    if (!note) throw new NotFoundException('Nota no encontrada');

    // 2. Preparamos el HTML (Podríamos usar un template engine, pero esto basta por ahora)
    const tagsHtml = note.tags.map(t => `<span class="tag">#${t}</span>`).join('');
    const html = `
      <h1>${note.title}</h1>
      <p>${note.content}</p>
      <div style="margin-top: 20px;">${tagsHtml}</div>
      <p class="meta">Creado el: ${new Date(note.createdAt).toLocaleDateString()}</p>
    `;

    // 3. Generamos el PDF
    return await this.pdfGenerator.generate(html);
  }
}