import { Note } from '../entities/note.entity';

export interface PdfGeneratorPort {
  generate(htmlContent: string): Promise<Buffer>;
}