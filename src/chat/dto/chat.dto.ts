import { IsDefined, IsEnum, IsString } from 'class-validator';
import { SenderType } from '@db';

class CreateMessageDto {
  @IsString()
  @IsDefined()
  chatSessionId: string;

  @IsString()
  @IsDefined()
  message: string;

  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  @IsEnum(SenderType)
  @IsDefined()
  sender: SenderType;
}
export { CreateMessageDto };
