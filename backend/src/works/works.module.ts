import { Module } from '@nestjs/common';
import { WorksController } from './works.controller';
import { SubmissionsController } from './submissions.controller';
import { WorksService } from './works.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [WorksController, SubmissionsController],
  providers: [WorksService, PrismaService],
})
export class WorksModule {}
