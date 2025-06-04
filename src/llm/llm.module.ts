import { Module } from '@nestjs/common';
import { LlmService } from './llm.service';
import { ConfigService } from '@nestjs/config';
import { ChatService } from '../chat/chat.service';

@Module({
  providers: [LlmService, ConfigService, ChatService],
  exports: [LlmService],
})
export class LlmModule {}
