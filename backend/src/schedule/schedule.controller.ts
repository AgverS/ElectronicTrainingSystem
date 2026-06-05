import { Controller, Get, Query } from '@nestjs/common';
import { ScheduleService } from './schedule.service';

@Controller('schedule')
export class ScheduleController {
  constructor(private schedule: ScheduleService) {}

  @Get()
  async getSchedule(@Query('from') from: string, @Query('to') to: string) {
    return this.schedule.getSchedule(from, to);
  }
}
