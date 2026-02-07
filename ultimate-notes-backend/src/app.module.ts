import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config'; // 👈 Importar
import { MongooseModule } from '@nestjs/mongoose';
import { NotesModule } from './notes/notes.module';
import { AuthModule } from './auth/auth.module'; // 👈 Importar
import { UsersModule } from './users/users.module'; // 👈 Importar

@Module({
  imports: [
    ConfigModule.forRoot(), // 👈 Agrega esto AL PRINCIPIO de los imports
    MongooseModule.forRoot(
      // ... tu conexión de mongo ...
      'mongodb+srv://hernandezmolinaisaac05_db_user:BrM0uf0kerpZ3kPD@cluster0.queuzv4.mongodb.net/?appName=Cluster0'
    ),
    NotesModule,
    AuthModule,
    UsersModule,
  ],
})
export class AppModule {}