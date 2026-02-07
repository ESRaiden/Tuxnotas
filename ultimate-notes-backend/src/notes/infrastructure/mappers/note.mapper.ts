import { Note } from '../../domain/entities/note.entity'; // 👈 Importamos Entidad
import { NoteDocument } from '../schemas/note.schema'; // 👈 Importamos Esquema

export class NoteMapper {
  static toDomain(noteDoc: NoteDocument): Note {
    return new Note(
      noteDoc._id.toString(),
      noteDoc.title,
      noteDoc.content,
      noteDoc.tags || [],
      noteDoc.createdAt || new Date(),
      noteDoc.updatedAt || new Date(),
      noteDoc.userId ? noteDoc.userId.toString() : '', 
      noteDoc.teamId ? noteDoc.teamId.toString() : null,
      noteDoc.lastEditedBy ? noteDoc.lastEditedBy.toString() : undefined
    );
  }

  static toPersistence(note: Note) {
    return {
      title: note.title,
      content: note.content,
      tags: note.tags,
      userId: note.userId,
      teamId: note.teamId,
    };
  }
}