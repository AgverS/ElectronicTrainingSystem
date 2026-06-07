import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { ScheduleService } from './schedule.service';

@Controller('schedule')
export class ScheduleController {
  constructor(private schedule: ScheduleService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getSchedule(@Query('from') from: string, @Query('to') to: string, @Request() req: any) {
    return this.schedule.getSchedule(from, to, req.user?.sub, req.user?.role);
  }
}
