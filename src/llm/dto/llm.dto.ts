import { IsDefined, IsEnum, IsOptional, IsString } from 'class-validator';

enum Model {
  GEMMA3_1b = 'gemma3:1b',
  QWEN3_06b = 'qwen3:0.6b',
  PHI = 'phi',
}

class StreamChatDto {
  @IsOptional()
  @IsEnum(Model)
  model?: Model = Model.GEMMA3_1b;

  @IsString()
  @IsDefined()
  prompt: string;

  @IsString()
  @IsDefined()
  chatSessionId: string;
}

type StreamFunctionType = {
  onChunk: (chunk: string) => void;
  onDone?: (fullResponse: string) => Promise<boolean> | boolean;
  onError?: (error: string) => void;
};

export { StreamChatDto, StreamFunctionType, Model };
