import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ChatService } from './chat.service';
import { SenderType } from '@db';

@WebSocketGateway({
  cors: { origin: '*' },
})
export class ChatGateway {
  private readonly logger = new Logger(ChatGateway.name);
  constructor(
    private readonly configService: ConfigService,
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
    const model = data.model || 'gemma3:1b';
    let buffer = '';
    let fullResponse = '';

    try {
      const URL: string | undefined = this.configService.get('LOCAL_LLM_URL');

      if (!URL) {
        this.logger.error('Missing url for ollama');
        return;
      }

      await this.chatService.createMessage({
        chatSessionId: data.chatSessionId,
        sender: SenderType.USER,
        message: data.prompt,
      });

      const response = await fetch(URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          prompt: data.prompt,
          stream: true,
        }),
      });

      if (!response.ok || !response.body) {
        client.emit('error', 'Failed to connect to Ollama');
        this.logger.error('Failed to connect to Ollama');
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        buffer += chunk;

        let boundary = buffer.indexOf('\n');
        while (boundary !== -1) {
          const line = buffer.slice(0, boundary).trim();

          // Wait for a full line before slicing from the buffer
          try {
            const parsed = JSON.parse(line); // This will throw if not a complete line
            buffer = buffer.slice(boundary + 1); // Only remove if parse succeeded

            const content = parsed.response ?? '';
            const isDone = parsed.done ?? false;

            if (content) {
              client.emit('chunk', content);
              fullResponse += content;
            }

            if (isDone) {
              client.emit('done');
              await this.chatService.createMessage({
                chatSessionId: data.chatSessionId,
                sender: SenderType.AI,
                message: fullResponse,
              });
            }

            boundary = buffer.indexOf('\n');
          } catch (err) {
            // Don't slice the buffer — keep it until next chunk
            this.logger.warn(
              'Waiting for complete line, skipping partial:',
              line,
            );
            break;
          }
        }
      }
    } catch (err) {
      this.logger.error('Error during API fetch:', err);
      client.emit('error', 'Error during API fetch');
    }
  }
}
