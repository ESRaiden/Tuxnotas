import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Note, NoteSchema } from './infrastructure/schemas/note.schema';
import { MongoNoteRepository } from './infrastructure/adapters/mongo-note.repository';
import { PuppeteerPdfGenerator } from './infrastructure/adapters/puppeteer-pdf.generator';
import { GeminiAiService } from './infrastructure/adapters/gemini-ai.service';
import { UpdateNoteUseCase } from './application/use-cases/update-note.use-case'; // 👈 Nuevo
import { DeleteNoteUseCase } from './application/use-cases/delete-note.use-case'; // 👈 Nuevo
import { NotesGateway } from './notes.gateway';

// Casos de Uso
import { CreateNoteUseCase } from './application/use-cases/create-note.use-case';
import { GetNotesUseCase } from './application/use-cases/get-notes.use-case';
import { ExportNotePdfUseCase } from './application/use-cases/export-note-pdf.use-case';
import { SummarizeNoteUseCase } from './application/use-cases/summarize-note.use-case';
import { GenerateQuizUseCase } from './application/use-cases/generate-quiz.use-case'; // 👈 El nuevo integrante

import { NoteController } from './infrastructure/controllers/note.controller';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Note.name, schema: NoteSchema }]),
  ],
  controllers: [NoteController],
  providers: [
    NotesGateway,
    // Casos de Uso (Lógica)
    CreateNoteUseCase,
    GetNotesUseCase,
    ExportNotePdfUseCase,
    SummarizeNoteUseCase,
    GenerateQuizUseCase, 
    UpdateNoteUseCase,
    DeleteNoteUseCase,

    // Adaptadores (Infraestructura)
    {
      provide: 'NoteRepositoryPort',
      useClass: MongoNoteRepository,
    },
    {
      provide: 'PdfGeneratorPort',
      useClass: PuppeteerPdfGenerator,
    },
    {
      provide: 'AiServicePort',
      useClass: GeminiAiService,
    },
  ],
  exports: [
    CreateNoteUseCase,
    GetNotesUseCase,
    ExportNotePdfUseCase,
    SummarizeNoteUseCase,
    GenerateQuizUseCase, // 👈 Exportamos el Quiz
    UpdateNoteUseCase,
    DeleteNoteUseCase
  ],
})
export class NotesModule {}