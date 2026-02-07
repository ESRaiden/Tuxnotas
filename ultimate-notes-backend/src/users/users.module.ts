import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './schemas/user.schema';
import { Team, TeamSchema } from './schemas/team.schema'; // 👈 Importar Schema
import { UsersService } from './users.service';
import { TeamsService } from './teams.service'; // 👈 Importar Service
import { TeamsController } from './teams.controller'; // 👈 Importar Controller

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Team.name, schema: TeamSchema }, // 👈 Registrar Tabla Teams
    ]),
  ],
  controllers: [TeamsController], // 👈 Registrar Controlador
  providers: [UsersService, TeamsService], // 👈 Registrar Servicio
  exports: [UsersService, TeamsService],
})
export class UsersModule {}