import { IsOptional, IsString } from 'class-validator';

class CreateHorseDto {
  @IsString()
  name: string;

  @IsString()
  dateOfBirth: string;

  @IsString()
  breed: string;

  @IsString()
  @IsOptional()
  horsePicture: string;
}
export { CreateHorseDto };
