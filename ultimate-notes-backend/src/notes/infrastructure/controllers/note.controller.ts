import { Body, Controller, Post, Get, Put, Delete, Param, Res, InternalServerErrorException, Query } from '@nestjs/common';
import type { Response } from 'express';
import { CreateNoteUseCase } from '../../application/use-cases/create-note.use-case';
import { GetNotesUseCase } from '../../application/use-cases/get-notes.use-case';
import { UpdateNoteUseCase } from '../../application/use-cases/update-note.use-case';
import { DeleteNoteUseCase } from '../../application/use-cases/delete-note.use-case';
import { ExportNotePdfUseCase } from '../../application/use-cases/export-note-pdf.use-case';
import { SummarizeNoteUseCase } from '../../application/use-cases/summarize-note.use-case';
import { GenerateQuizUseCase } from '../../application/use-cases/generate-quiz.use-case';

class CreateNoteDto {
  title: string;
  content: string;
  tags: string[];
  userId: string;
  teamId?: string;
}

@Controller('notes')
export class NoteController {
  constructor(
    private readonly createNoteUseCase: CreateNoteUseCase,
    private readonly getNotesUseCase: GetNotesUseCase,
    private readonly updateNoteUseCase: UpdateNoteUseCase,
    private readonly deleteNoteUseCase: DeleteNoteUseCase,
    private readonly exportNotePdfUseCase: ExportNotePdfUseCase,
    private readonly summarizeNoteUseCase: SummarizeNoteUseCase,
    private readonly generateQuizUseCase: GenerateQuizUseCase,
  ) {}

  @Post()
  async create(@Body() body: CreateNoteDto) {
    try {
      const note = await this.createNoteUseCase.execute(
        body.title,
        body.content,
        body.tags || [],
        body.userId,
        body.teamId,
      );
      
      const safeNote = note as any;

      return {
        id: safeNote.id || safeNote._id, 
        title: safeNote.title,
        content: safeNote.content,
        tags: safeNote.tags,
        userId: safeNote.userId,
        teamId: safeNote.teamId,
        createdAt: safeNote.createdAt,
      };
    } catch (error) {
      console.error('❌ Error creando nota:', error);
      throw new InternalServerErrorException('Error al guardar nota');
    }
  }

  // 👇 ACTUALIZADO: Endpoint con filtros
  @Get()
  async findAll(@Query('userId') userId: string, @Query('teamId') teamId?: string) {
    if (!userId && !teamId) return [];
    return await this.getNotesUseCase.execute(userId, teamId);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: CreateNoteDto) {
    return await this.updateNoteUseCase.execute(
      id,
      body.title,
      body.content,
      body.tags || [],
    );
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return await this.deleteNoteUseCase.execute(id);
  }

  @Get(':id/pdf')
  async downloadPdf(@Param('id') id: string, @Res() res: Response) {
    const pdfBuffer = await this.exportNotePdfUseCase.execute(id);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename=nota-${id}.pdf`,
      'Content-Length': pdfBuffer.length,
    });
    res.end(pdfBuffer);
  }

  @Post(':id/summarize')
  async summarize(@Param('id') id: string) {
    const summary = await this.summarizeNoteUseCase.execute(id);
    return { summary };
  }

  @Post(':id/quiz')
  async generateQuiz(@Param('id') id: string) {
    const quiz = await this.generateQuizUseCase.execute(id);
    return { quiz };
  }
}