import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService
  ) {}

  // 1. REGISTRO
  async register(name: string, email: string, pass: string) {
    const existing = await this.usersService.findOne(email);
    if (existing) throw new UnauthorizedException('El usuario ya existe');

    const salt = await bcrypt.genSalt();
    const hashPassword = await bcrypt.hash(pass, salt);

    const user = await this.usersService.create({ name, email, password: hashPassword });
    
    // 👇 CORRECCIÓN: Devolvemos el usuario completo con ID
    const userObject = user as any;
    return { 
      message: 'Usuario creado exitosamente', 
      user: {
        id: userObject._id, // Importante
        name: userObject.name,
        email: userObject.email
      }
    };
  }

  // 2. LOGIN
  async login(email: string, pass: string) {
    const user = await this.usersService.findOne(email);
    
    if (!user || !(await bcrypt.compare(pass, user.password))) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const userObject = user as any;
    const payload = { sub: userObject._id, email: user.email, name: user.name };
    
    return {
      access_token: await this.jwtService.signAsync(payload),
      // 👇 CORRECCIÓN CRÍTICA: Aquí es donde faltaba el ID
      user: { 
        id: userObject._id, // Ahora sí enviamos el ID al frontend
        name: user.name, 
        email: user.email 
      }
    };
  }
}