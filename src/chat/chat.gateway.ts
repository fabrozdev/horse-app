import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { ChatService } from './chat.service';
import { SenderType } from '@db';
import { LlmService } from '../llm/llm.service';
import { Model } from '../llm/dto/llm.dto';

@WebSocketGateway({
  cors: { origin: '*' },
})
export class ChatGateway {
  private readonly logger = new Logger(ChatGateway.name);
  constructor(
    private readonly llmService: LlmService,
    private chatService: ChatService,
  ) {}
  @WebSocketServer()
  server: Server;

  @SubscribeMessage('generate')
  async handleGenerate(
    @MessageBody()
    data: { prompt: string; chatSessionId: string; model?: string },
    @ConnectedSocket() client: Socket,
  ) {
    await this.llmService.streamGenerate({
      prompt: data.prompt,
      chatSessionId: data.chatSessionId,
      onChunk: (chunk) => client.emit('chunk', chunk),
      onDone: () => client.emit('done'),
      onError: (err) => client.emit('error', err),
    });
  }

  @SubscribeMessage('chat')
  async handleChat(
    @MessageBody()
    data: { prompt: string; chatSessionId: string; model?: Model },
    @ConnectedSocket() client: Socket,
  ) {
    await this.llmService.stream({
      prompt: data.prompt,
      chatSessionId: data.chatSessionId,
      model: data.model,
      onChunk: (chunk) => client.emit('chunk', chunk),
      onDone: () => client.emit('done'),
      onError: (err) => client.emit('error', err),
    });
  }
}
