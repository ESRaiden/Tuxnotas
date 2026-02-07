import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type NoteDocument = HydratedDocument<Note>;

@Schema({
  timestamps: true, // Mongoose gestiona la creación de fechas aquí
  toJSON: {
    virtuals: true,
    versionKey: false,
    transform: (doc, ret: any) => {
      ret.id = ret._id;
      delete ret._id;
    },
  },
})
export class Note {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  content: string;

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ type: Types.ObjectId, ref: 'User', required: false })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Team', required: false })
  teamId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: false })
  lastEditedBy: Types.ObjectId;

  // 👇 AGREGAMOS ESTO PARA QUE TYPESCRIPT RECONOZCA LAS FECHAS
  createdAt: Date;
  updatedAt: Date;
}

export const NoteSchema = SchemaFactory.createForClass(Note);