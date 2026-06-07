import { Controller, Get, Post, Body, UseGuards, Request, Query } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { JournalService } from './journal.service';

@Controller('journal')
export class JournalController {
  constructor(private journal: JournalService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getStudentJournal(@Request() req: any) {
    return this.journal.getStudentJournal(req.user.sub);
  }

  @Get('teacher/subjects')
  @UseGuards(JwtAuthGuard)
  async getTeacherSubjects(@Request() req: any) {
    return this.journal.getTeacherSubjects(req.user.sub);
  }

  @Get('teacher')
  @UseGuards(JwtAuthGuard)
  async getTeacherJournal(@Query('subjectId') subjectId: string, @Query('groupId') groupId: string) {
    return this.journal.getTeacherJournal(Number(subjectId), Number(groupId));
  }

  @Post('cell')
  @UseGuards(JwtAuthGuard)
  async updateCell(
    @Body() body: { studentId: number; lessonId: number; grade?: number | null; attendance?: string },
  ) {
    return this.journal.updateCell(body.studentId, body.lessonId, body.grade, body.attendance);
  }

  @Post('lesson')
  @UseGuards(JwtAuthGuard)
  async addLesson(
    @Body()
    body: {
      subjectId: number;
      groupId: number;
      date: string;
      type: string;
      slot?: string;
      startTime?: string;
      endTime?: string;
      room?: string;
    },
  ) {
    return this.journal.addLesson(body);
  }

  @Post('arrival')
  @UseGuards(JwtAuthGuard)
  async markArrival(
    @Body() body: { studentId: number; lessonId: number; arrivalTime: string },
  ) {
    return this.journal.markArrival(body.studentId, body.lessonId, body.arrivalTime);
  }
}
