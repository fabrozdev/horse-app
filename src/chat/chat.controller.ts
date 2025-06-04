import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Request,
} from '@nestjs/common';
import { ChatService } from './chat.service';
import { CreateMessageDto } from './dto/chat.dto';

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}
  @Post('session')
  async createSession(@Request() req, @Body('title') title: string) {
    return this.chatService.createSession(req.user.id, title);
  }

  @Post('message')
  async createMessage(@Body() payload: CreateMessageDto) {
    return this.chatService.createMessage(payload);
  }

  @Get('session/:id')
  @HttpCode(HttpStatus.OK)
  async getSession(@Param('id') sessionId: string) {
    return this.chatService.getSessionMessages(sessionId);
  }

  @Get('all')
  @HttpCode(HttpStatus.OK)
  async getChats(@Request() req) {
    return this.chatService.getChatSessionsByUserId(req.user.id);
  }
}
