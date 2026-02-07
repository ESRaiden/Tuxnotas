import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async create(user: any): Promise<User> {
    const newUser = new this.userModel(user);
    return newUser.save();
  }

  // 👇 LA SOLUCIÓN: Prometemos devolver User O Null
  async findOne(email: string): Promise<User | null> {
    return this.userModel.findOne({ email }).exec();
  }
}