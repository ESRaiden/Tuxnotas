import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Team } from './schemas/team.schema';

@Injectable()
export class TeamsService {
  constructor(@InjectModel(Team.name) private teamModel: Model<Team>) {}

  // 1. Crear un Grupo
  async createTeam(name: string, ownerId: string): Promise<Team> {
    const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase(); // Genera código tipo "X7K2P1"
    
    const newTeam = new this.teamModel({
      name,
      owner: new Types.ObjectId(ownerId),
      inviteCode,
      members: [new Types.ObjectId(ownerId)], // El dueño es el primer miembro
    });

    return newTeam.save();
  }

  // 2. Unirse a un Grupo por código
  async joinTeam(inviteCode: string, userId: string): Promise<Team> {
    const team = await this.teamModel.findOne({ inviteCode });
    if (!team) throw new NotFoundException('Código de invitación inválido');

    // Usamos $addToSet para no duplicar si el usuario ya está dentro
    const updatedTeam = await this.teamModel.findByIdAndUpdate(
      team._id,
      { $addToSet: { members: new Types.ObjectId(userId) } },
      { new: true }
    ).exec();

    if (!updatedTeam) throw new BadRequestException('Error al unirse al grupo');
    return updatedTeam;
  }

  // 3. Ver mis equipos
  async getUserTeams(userId: string): Promise<Team[]> {
    return this.teamModel.find({ members: new Types.ObjectId(userId) }).exec();
  }
}