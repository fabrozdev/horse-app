/*eslint-disable @typescript-eslint/require-await*/
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/common/prisma/prisma.service';
import { ChatSession, Message, SenderType } from '@db';
import { CreateMessageDto } from './dto/chat.dto';

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(private prisma: PrismaService) {}

  async createSession(userId: string, title: string): Promise<ChatSession> {
    this.logger.log(
      `Attempting creating a chat session for user id: ${userId}`,
    );

    return this.prisma.chatSession.create({
      data: {
        userId: userId,
        title,
      },
    });
  }

  async createMessage(dto: CreateMessageDto): Promise<void> {
    this.logger.log(
      `Attempting creating a message for chat id: ${dto.chatSessionId}`,
    );
    const session = await this.prisma.chatSession.findUnique({
      where: { id: dto.chatSessionId },
    });

    if (!session) {
      throw new NotFoundException('Chat session not found');
    }

    // Store message
    await this.prisma.message.create({
      data: {
        chatSessionId: dto.chatSessionId,
        sender: dto.sender,
        content: dto.message,
      },
    });
  }

  async getSessionMessages(sessionId: string): Promise<Message[]> {
    this.logger.log(`Attempting getting chat session with id: ${sessionId}`);
    const session = await this.prisma.chatSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new NotFoundException('Chat session not found');
    }
    const messages = await this.prisma.message.findMany({
      where: { chatSessionId: sessionId },
      orderBy: { createdAt: 'asc' },
    });
    return messages.filter((m) => m.sender != SenderType.system);
  }

  async getChatSessionsByUserId(userId: string): Promise<ChatSession[]> {
    this.logger.log(`Attempting getting all the chat for user: ${userId}`);
    return this.prisma.chatSession.findMany({
      where: {
        userId: userId,
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
