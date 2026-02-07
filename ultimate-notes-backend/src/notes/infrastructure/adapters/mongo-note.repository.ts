import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Note } from '../../domain/entities/note.entity';
import { Note as NoteSchema } from '../schemas/note.schema';
import { NoteRepositoryPort } from '../../domain/ports/note-repository.port';
import { NoteMapper } from '../mappers/note.mapper'; // 👈 Asegúrate que esta ruta exista

@Injectable()
export class MongoNoteRepository implements NoteRepositoryPort {
  constructor(@InjectModel(NoteSchema.name) private noteModel: Model<NoteSchema>) {}

  async save(note: Note): Promise<Note> {
    const persistenceData = NoteMapper.toPersistence(note);
    const createdNote = new this.noteModel(persistenceData);
    const savedNote = await createdNote.save();
    return NoteMapper.toDomain(savedNote);
  }

  async findAll(filter: any = {}): Promise<Note[]> {
    const notes = await this.noteModel.find(filter).sort({ createdAt: -1 }).exec();
    return notes.map(note => NoteMapper.toDomain(note));
  }

  async findById(id: string): Promise<Note | null> {
    const note = await this.noteModel.findById(id).exec();
    if (!note) return null;
    return NoteMapper.toDomain(note);
  }

  async update(id: string, title: string, content: string, tags: string[]): Promise<Note | null> {
    const updatedNote = await this.noteModel.findByIdAndUpdate(
      id,
      { title, content, tags },
      { new: true }
    ).exec();

    if (!updatedNote) return null;
    return NoteMapper.toDomain(updatedNote);
  }

  async delete(id: string): Promise<void> {
    await this.noteModel.findByIdAndDelete(id).exec();
  }
}