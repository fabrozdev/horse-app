import {
  IsString,
  IsOptional,
  IsEmail,
  IsEnum,
  IsUrl,
  MinLength,
  IsDefined,
  IsUUID,
} from 'class-validator';
import { Role } from '@db';

class SignInDto {
  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsOptional()
  @IsUrl()
  profilePicture?: string;

  @IsOptional()
  @IsString()
  country?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsEnum(Role)
  role?: Role;
}

class CreateUserDto extends SignInDto {
  @IsUUID()
  @IsDefined()
  verificationToken: string;
}
export { CreateUserDto, SignInDto };
