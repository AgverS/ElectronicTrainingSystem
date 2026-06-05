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
  async getTeacherJournal(@Query('subjectId') subjectId: string) {
    return {
      lessons: [],
      students: [],
      cells: [],
    };
  }

  @Post('cell')
  @UseGuards(JwtAuthGuard)
  async updateCell(@Body() body: { studentId: number; lessonId: number; grade?: number; attendance?: string }) {
    return this.journal.updateCell(body.studentId, body.lessonId, body.grade, body.attendance);
  }
}
