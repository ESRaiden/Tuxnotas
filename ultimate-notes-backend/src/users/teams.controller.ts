import { Controller, Post, Body, Get, Param, Query } from '@nestjs/common';
import { TeamsService } from './teams.service';

@Controller('teams')
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  // POST /teams/create -> Crear grupo
  @Post('create')
  async create(@Body() body: { name: string; userId: string }) {
    return this.teamsService.createTeam(body.name, body.userId);
  }

  // POST /teams/join -> Unirse con código
  @Post('join')
  async join(@Body() body: { code: string; userId: string }) {
    return this.teamsService.joinTeam(body.code, body.userId);
  }

  // GET /teams?userId=XXX -> Ver mis grupos
  @Get()
  async getMyTeams(@Query('userId') userId: string) {
    return this.teamsService.getUserTeams(userId);
  }
}