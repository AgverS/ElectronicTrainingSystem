import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private users: UsersService) {}

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  async getProfile(@Request() req: any) {
    return this.users.getProfile(req.user.sub);
  }

  @Get('classmates')
  @UseGuards(JwtAuthGuard)
  async getClassmates(@Request() req: any) {
    return this.users.getClassmates(req.user.sub);
  }
}
