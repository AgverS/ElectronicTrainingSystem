import { Controller, Get, Param, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { SubjectsService } from './subjects.service';

@Controller('subjects')
export class SubjectsController {
  constructor(private subjects: SubjectsService) {}

  @Get('overview')
  @UseGuards(JwtAuthGuard)
  async getOverview(@Request() req: any) {
    return this.subjects.getStudentOverview(req.user.sub);
  }

  @Get(':id/student')
  @UseGuards(JwtAuthGuard)
  async getStudentSubject(@Param('id') id: string, @Request() req: any) {
    return this.subjects.getStudentSubjectDetail(Number(id), req.user.sub);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getSubject(@Param('id') id: string) {
    return this.subjects.getSubjectWithWorks(Number(id));
  }
}
