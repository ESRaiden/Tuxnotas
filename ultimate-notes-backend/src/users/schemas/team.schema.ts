import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type TeamDocument = HydratedDocument<Team>;

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    versionKey: false,
    transform: (doc, ret: any) => {
      ret.id = ret._id;
      delete ret._id;
    },
  },
})
export class Team {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  inviteCode: string; // El código mágico (Ej: A7X-99)

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  owner: Types.ObjectId; // Quién creó el grupo

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }] })
  members: Types.ObjectId[]; // Lista de IDs de los miembros
}

export const TeamSchema = SchemaFactory.createForClass(Team);