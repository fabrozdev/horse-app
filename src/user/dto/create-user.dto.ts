/* eslint-disable @typescript-eslint/no-unsafe-call*/

import {
  IsString,
  IsOptional,
  IsEmail,
  IsEnum,
  IsUrl,
  MinLength,
} from 'class-validator';
import { Role } from '@prisma/client';

class CreateUserDto {
  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string; // We usually don't accept a passwordHash directly from user input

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
export { CreateUserDto };
