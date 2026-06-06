import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SubjectsService {
  constructor(private prisma: PrismaService) {}

  async getSubjectWithWorks(subjectId: number) {
    const subject = await this.prisma.subject.findUniqueOrThrow({
      where: { id: subjectId },
      include: { works: true },
    });

    return {
      id: subject.id,
      name: subject.name,
      teacherId: subject.teacherId,
      works: subject.works,
    };
  }
}
