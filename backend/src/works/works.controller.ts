import { Controller, Get, Patch, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { WorksService } from './works.service';

@Controller('works')
export class WorksController {
  constructor(private works: WorksService) {}

  @Get(':id/submissions')
  @UseGuards(JwtAuthGuard)
  async getSubmissions(@Param('id') id: string) {
    return this.works.getSubmissions(Number(id));
  }

  @Get(':id/student')
  @UseGuards(JwtAuthGuard)
  async getStudentWork(@Param('id') id: string) {
    const work = await this.works.getSubmissions(Number(id));
    return {
      ...work,
      submission: work.submissions[0] || null,
    };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async updateWork(@Param('id') id: string, @Body() body: any) {
    return { id, ...body };
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async createWork(@Request() req: any, @Body() body: any) {
    return this.works.createWork(body.subjectId, body);
  }
}
