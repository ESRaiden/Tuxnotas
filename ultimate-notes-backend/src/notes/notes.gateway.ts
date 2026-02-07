import { WebSocketGateway, WebSocketServer, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ cors: { origin: '*' } }) // Permitimos conexiones desde cualquier lado
export class NotesGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;

  handleConnection(client: any) {
    console.log(`Cliente conectado: ${client.id}`);
  }

  handleDisconnect(client: any) {
    console.log(`Cliente desconectado: ${client.id}`);
  }

  // Esta función es la que usaremos para avisar a todos
  notifyNoteUpdate(action: string, data: any) {
    // Emitimos un evento llamado 'notes_update' con los datos
    this.server.emit('notes_update', { action, data });
  }
}