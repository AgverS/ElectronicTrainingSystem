import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { SubjectsService } from './subjects.service';

@Controller('subjects')
export class SubjectsController {
  constructor(private subjects: SubjectsService) {}

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getSubject(@Param('id') id: string) {
    return this.subjects.getSubjectWithWorks(Number(id));
  }
}
