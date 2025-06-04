import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ChatService } from '../chat/chat.service';
import { Model, StreamChatDto, StreamFunctionType } from './dto/llm.dto';
import { SenderType } from '@db';
import { SYSTEM_PROMPT } from './config/system-prompt';
import { CLASSIFIER_PROMPT } from './config/classifier-prompt';
import { buildSystemPrompt } from './helpers/llm.helper';

@Injectable()
export class LlmService {
  private readonly URL_GENERATE?: string;
  private readonly URL_CHAT?: string;
  private readonly logger = new Logger(LlmService.name);
  constructor(
    private readonly configService: ConfigService,
    private readonly chatService: ChatService,
  ) {
    this.URL_GENERATE = this.configService.get<string>(
      'LOCAL_LLM_URL_GENERATE',
    );
    this.URL_CHAT = this.configService.get<string>('LOCAL_LLM_URL_CHAT');
  }

  async streamGenerate(
    payload: StreamChatDto & StreamFunctionType,
  ): Promise<void> {
    const { model, prompt, chatSessionId, onError, onDone, onChunk } = payload;
    let buffer = '';
    let fullResponse = '';

    try {
      if (!this.URL_GENERATE) {
        const msg = 'Missing url for Ollama';
        this.logger.error(msg);
        onError?.(msg);
        return;
      }

      if (!chatSessionId) {
        const msg = 'Missing url chatSessionId';
        this.logger.error(msg);
        onError?.(msg);
        return;
      }

      await this.chatService.createMessage({
        chatSessionId,
        sender: SenderType.user,
        message: prompt,
      });

      const response = await fetch(this.URL_GENERATE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, prompt, stream: true }),
      });

      if (!response.ok || !response.body) {
        const msg = 'Failed to connect to Ollama';
        this.logger.error(msg);
        onError?.(msg);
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

          try {
            const parsed = JSON.parse(line);
            buffer = buffer.slice(boundary + 1);

            const content: string = parsed.response ?? '';
            const isDone = parsed.done ?? false;

            if (content) {
              onChunk(content);
              fullResponse += content;
            }

            if (isDone) {
              await this.chatService.createMessage({
                chatSessionId,
                sender: SenderType.assistant,
                message: fullResponse,
              });

              await onDone?.(fullResponse);
            }

            boundary = buffer.indexOf('\n');
          } catch {
            this.logger.warn(
              'Waiting for complete line, skipping partial:',
              line,
            );
            break;
          }
        }
      }
    } catch (err) {
      const msg = 'Error during API fetch';
      this.logger.error(msg, err);
      onError?.(msg);
    }
  }

  async streamChat(payload: StreamChatDto & StreamFunctionType): Promise<void> {
    const { chatSessionId, prompt, onDone, onError, onChunk } = payload;

    if (!this.URL_CHAT) {
      const msg = 'Missing url for Ollama';
      this.logger.error(msg);
      onError?.(msg);
      return;
    }

    if (!chatSessionId) {
      const msg = 'Missing url chatSessionId';
      this.logger.error(msg);
      onError?.(msg);
      return;
    }

    const isHorseRelated = await this.classify(prompt);

    if (!isHorseRelated) {
      onChunk('Sorry, I only help with horse-related topics.');
      return;
    }

    const history = await this.chatService.getSessionMessages(chatSessionId);
    const messages = history.map((msg) => ({
      role: msg.sender,
      content: msg.content,
    }));

    if (history.length == 0) {
      const SYSTEM = {
        role: SenderType.system,
        content: SYSTEM_PROMPT,
      };

      messages.push(SYSTEM);
      await this.chatService.createMessage({
        chatSessionId,
        sender: SenderType.system,
        message: SYSTEM.content,
      });
    }

    await this.chatService.createMessage({
      chatSessionId,
      sender: SenderType.user,
      message: prompt,
    });

    const payloadLlm = {
      model: Model.QWEN3_06b,
      messages: [...messages, { role: SenderType.user, content: prompt }],
      stream: true,
    };

    const response = await fetch(this.URL_CHAT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payloadLlm),
    });

    if (!response.body) {
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let fullResponse = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      buffer += chunk;

      let boundary = buffer.indexOf('\n');
      while (boundary !== -1) {
        const line = buffer.slice(0, boundary).trim();

        try {
          const parsed = JSON.parse(line);
          buffer = buffer.slice(boundary + 1); // move buffer forward

          const content: string = parsed.message?.content ?? '';
          const isDone: boolean = parsed.done ?? false;

          if (content) {
            fullResponse += content;
            onChunk(content);
          }

          if (isDone) {
            await this.chatService.createMessage({
              chatSessionId,
              sender: SenderType.assistant,
              message: fullResponse,
            });
            await onDone?.(fullResponse);
          }

          boundary = buffer.indexOf('\n');
        } catch (err) {
          const msg = 'Error during API fetch';
          this.logger.error(msg, err);
          onError?.(msg);
        }
      }
    }
  }

  async classify(prompt: string, history?: LLmPayload[]): Promise<boolean> {
    if (!this.URL_CHAT) {
      this.logger.error('Missing url for Ollama');
      return false;
    }
    try {
      const messages: LLmPayload[] = [];
      const systemPrompt = buildSystemPrompt(CLASSIFIER_PROMPT);
      messages.push(systemPrompt);
      if (history) messages.push(...history);
      messages.push({
        role: SenderType.user,
        content: prompt,
      });

      const res = await fetch(this.URL_CHAT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: Model.QWEN3_06b,
          messages,
          stream: false,
        }),
      });

      const json = await res.json();
      this.logger.debug(`Classifier with thinking: ${json.message?.content}`);

      const result = json.message?.content
        ?.replace(/<THINK>[\s\S]*?<\/THINK>/gi, '')
        .trim()
        .toUpperCase();
      this.logger.debug(`Classifier result: ${result}`);
      return result === 'YES';
    } catch (error) {
      this.logger.error('Classification request failed', error);
      return false;
    }
  }
}
