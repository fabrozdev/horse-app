import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../../user/user.service';
import { User } from '@prisma/client';
import { CreateUserDto } from '../../user/dto/create-user.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private userService: UserService,
  ) {}

  async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt();
    return bcrypt.hash(password, salt);
  }

  async comparePassword(password: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(password, hashed);
  }

  generateJwt(userId: string) {
    return this.jwtService.sign({ sub: userId });
  }

  async validateUser(email: string, password: string) {
    const user = await this.userService.findByEmail(email);
    if (user && (await this.comparePassword(password, user.passwordHash))) {
      return user; // you could strip sensitive info here if you want
    }
    return null;
  }

  async register(payload: CreateUserDto) {
    const hash = await bcrypt.hash(payload.password, 10);
    await this.userService.create({ ...payload, password: hash });
  }

  login(user: { email: User['email']; id: User['id'] }) {
    const payload = { email: user.email, sub: user.id };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
