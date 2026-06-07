import { Controller, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { WorksService } from './works.service';

@Controller('submissions')
export class SubmissionsController {
  constructor(private works: WorksService) {}

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async gradeSubmission(
    @Param('id') id: string,
    @Body() body: { grade?: number | null; comment?: string },
  ) {
    return this.works.updateSubmission(Number(id), body.grade ?? null, body.comment ?? '');
  }
}
