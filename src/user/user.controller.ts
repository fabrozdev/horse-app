import { Controller, Get, Param } from '@nestjs/common';
import { UserService } from './user.service';
import { User } from '@db';

@Controller('user')
export class UserController {
  constructor(private userService: UserService) {}

  @Get('/:id')
  async getUserById(@Param('id') id: User['id']): Promise<User | null> {
    return this.userService.findById(id);
  }
}
