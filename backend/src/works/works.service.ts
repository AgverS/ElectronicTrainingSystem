import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WorksService {
  constructor(private prisma: PrismaService) {}

  async getSubmissions(workId: number) {
    const work = await this.prisma.subjectWork.findUniqueOrThrow({
      where: { id: Number(workId) },
      include: { subject: true },
    });

    const submissions = await this.prisma.submission.findMany({
      where: { workId: Number(workId) },
      include: { teammates: true },
    });

    return {
      id: work.id,
      title: work.title,
      type: work.type,
      subjectId: work.subjectId,
      subjectName: work.subject.name,
      deadline: work.deadline,
      isTeamWork: work.isTeamWork,
      submissions: submissions.map((s) => ({
        id: s.id,
        studentId: s.studentId,
        studentName: 'Student',
        fileUrl: s.fileUrl,
        fileName: s.fileName,
        grade: s.grade,
        comment: s.comment,
        submittedAt: s.submittedAt,
        teammates: s.teammates,
      })),
    };
  }

  async updateSubmission(submissionId: number, grade: number, comment: string) {
    return this.prisma.submission.update({
      where: { id: submissionId },
      data: { grade, comment },
    });
  }

  async createWork(subjectId: number, data: any) {
    return this.prisma.subjectWork.create({
      data: {
        subjectId,
        title: data.title,
        type: data.type,
        deadline: data.deadline,
        description: data.description,
        isTeamWork: data.isTeamWork,
        maxTeamSize: data.maxTeamSize,
      },
    });
  }
}
