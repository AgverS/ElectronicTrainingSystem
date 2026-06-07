import {
  Controller,
  Get,
  Patch,
  Put,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Request,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { WorksService } from './works.service';
import { uploadStorage, publicUrl, decodeOriginalName } from './upload.config';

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
  async getStudentWork(@Param('id') id: string, @Request() req: any) {
    return this.works.getStudentWork(Number(id), req.user.sub);
  }

  @Post(':id/submit')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file', { storage: uploadStorage }))
  async submit(
    @Param('id') id: string,
    @Request() req: any,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { teammates?: string },
  ) {
    if (!file) throw new BadRequestException('Файл не прикреплён');
    let teammates: { id: number; name: string }[] = [];
    if (body.teammates) {
      try {
        teammates = JSON.parse(body.teammates);
      } catch {
        teammates = [];
      }
    }
    return this.works.submitWork(
      Number(id),
      req.user.sub,
      decodeOriginalName(file.originalname),
      publicUrl(file.filename),
      teammates,
    );
  }

  @Post(':id/materials')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file', { storage: uploadStorage }))
  async addMaterial(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body() body: { url?: string; name?: string },
  ) {
    if (file) {
      const name = body.name || decodeOriginalName(file.originalname);
      return this.works.addMaterial(Number(id), publicUrl(file.filename), name);
    }
    return this.works.addMaterial(Number(id), body.url ?? '', body.name);
  }

  @Delete('materials/:materialId')
  @UseGuards(JwtAuthGuard)
  async removeMaterial(@Param('materialId') materialId: string) {
    return this.works.removeMaterial(Number(materialId));
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async updateWorkPut(@Param('id') id: string, @Body() body: any) {
    return this.works.updateWork(Number(id), body);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async updateWorkPatch(@Param('id') id: string, @Body() body: any) {
    return this.works.updateWork(Number(id), body);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async createWork(@Body() body: any) {
    return this.works.createWork(body.subjectId, body);
  }
}
