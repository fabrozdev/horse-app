import { Controller, Get, Param, Request } from '@nestjs/common';
import { UserService } from './user.service';
import { User } from '@db';

@Controller('user')
export class UserController {
  constructor(private userService: UserService) {}

  @Get('/')
  async getUserProfile(@Request() req): Promise<User | null> {
    return this.userService.findById(req.user.id);
  }

  @Get('/:id')
  async getUserById(@Param('id') id: User['id']): Promise<User | null> {
    return this.userService.findById(id);
  }
}
