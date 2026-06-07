import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

interface Teammate {
  id: number;
  name: string;
}

@Injectable()
export class WorksService {
  constructor(private prisma: PrismaService) {}

  private materials(work: { materials?: { id: number; url: string; name: string | null }[] }) {
    return (work.materials ?? []).map((m) => ({ id: m.id, url: m.url, name: m.name }));
  }

  async getSubmissions(workId: number) {
    const work = await this.prisma.subjectWork.findUniqueOrThrow({
      where: { id: workId },
      include: { subject: true, materials: { orderBy: { createdAt: 'asc' } } },
    });

    const submissions = await this.prisma.submission.findMany({
      where: { workId },
      include: {
        teammates: true,
        student: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      id: work.id,
      title: work.title,
      type: work.type,
      subjectId: work.subjectId,
      subjectName: work.subject.name,
      deadline: work.deadline,
      description: work.description,
      isTeamWork: work.isTeamWork,
      maxTeamSize: work.maxTeamSize,
      materials: this.materials(work),
      submissions: submissions.map((s) => ({
        id: s.id,
        studentId: s.studentId,
        studentName: s.student.name,
        fileUrl: s.fileUrl,
        fileName: s.fileName,
        grade: s.grade,
        comment: s.comment,
        submittedAt: s.submittedAt,
        isLate: this.isLate(work.deadline, s.submittedAt),
        teammates: s.teammates.map((t) => ({ id: t.studentId, name: t.studentName })),
      })),
    };
  }

  async getStudentWork(workId: number, studentId: number) {
    const work = await this.prisma.subjectWork.findUniqueOrThrow({
      where: { id: workId },
      include: { subject: true, materials: { orderBy: { createdAt: 'asc' } } },
    });

    const submission = await this.prisma.submission.findUnique({
      where: { workId_studentId: { workId, studentId } },
      include: { teammates: true },
    });

    return {
      id: work.id,
      title: work.title,
      type: work.type,
      subjectId: work.subjectId,
      subjectName: work.subject.name,
      deadline: work.deadline,
      description: work.description,
      isTeamWork: work.isTeamWork,
      maxTeamSize: work.maxTeamSize,
      materials: this.materials(work),
      submission: submission
        ? {
            id: submission.id,
            workId: submission.workId,
            studentId: submission.studentId,
            fileUrl: submission.fileUrl,
            fileName: submission.fileName,
            grade: submission.grade,
            comment: submission.comment,
            submittedAt: submission.submittedAt,
            isLate: this.isLate(work.deadline, submission.submittedAt),
            teammates: submission.teammates.map((t) => ({ id: t.studentId, name: t.studentName })),
          }
        : null,
    };
  }

  /** A submission is late if it was handed in after the work's deadline date. */
  private isLate(deadline: string | null, submittedAt: Date | null): boolean {
    if (!deadline || !submittedAt) return false;
    return submittedAt.toISOString().slice(0, 10) > deadline;
  }

  async updateSubmission(submissionId: number, grade: number | null, comment: string) {
    if (grade !== null && (grade < 1 || grade > 5)) {
      throw new BadRequestException('Оценка должна быть числом от 1 до 5');
    }
    return this.prisma.submission.update({
      where: { id: submissionId },
      data: { grade, comment },
    });
  }

  async createWork(subjectId: number, data: any) {
    if (!data.title || !data.type) {
      throw new BadRequestException('Укажите название и тип работы');
    }
    return this.prisma.subjectWork.create({
      data: {
        subjectId,
        title: data.title,
        type: data.type,
        deadline: data.deadline || null,
        description: data.description || null,
        isTeamWork: data.isTeamWork ?? false,
        maxTeamSize: data.isTeamWork ? data.maxTeamSize ?? 2 : null,
      },
    });
  }

  async updateWork(workId: number, data: any) {
    return this.prisma.subjectWork.update({
      where: { id: workId },
      data: {
        title: data.title,
        type: data.type,
        deadline: data.deadline || null,
        description: data.description || null,
        isTeamWork: data.isTeamWork ?? false,
        maxTeamSize: data.isTeamWork ? data.maxTeamSize ?? 2 : null,
      },
    });
  }

  async submitWork(
    workId: number,
    studentId: number,
    fileName: string,
    fileUrl: string,
    teammates: Teammate[],
  ) {
    const work = await this.prisma.subjectWork.findUnique({ where: { id: workId } });
    if (!work) throw new NotFoundException('Работа не найдена');

    const cleanTeammates = work.isTeamWork
      ? teammates.filter((t) => t && t.id && t.id !== studentId).slice(0, (work.maxTeamSize ?? 2) - 1)
      : [];

    await this.prisma.submission.upsert({
      where: { workId_studentId: { workId, studentId } },
      update: {
        fileName,
        fileUrl,
        submittedAt: new Date(),
        teammates: {
          deleteMany: {},
          create: cleanTeammates.map((t) => ({ studentId: t.id, studentName: t.name })),
        },
      },
      create: {
        workId,
        studentId,
        fileName,
        fileUrl,
        submittedAt: new Date(),
        teammates: {
          create: cleanTeammates.map((t) => ({ studentId: t.id, studentName: t.name })),
        },
      },
    });

    // Return the freshly-shaped work so the client can update in place.
    return this.getStudentWork(workId, studentId);
  }

  async addMaterial(workId: number, url: string, name?: string) {
    if (!url) throw new BadRequestException('Укажите ссылку или файл материала');
    const work = await this.prisma.subjectWork.findUnique({ where: { id: workId } });
    if (!work) throw new NotFoundException('Работа не найдена');
    await this.prisma.workMaterial.create({
      data: { workId, url, name: name || null },
    });
    return this.getSubmissions(workId);
  }

  async removeMaterial(materialId: number) {
    const material = await this.prisma.workMaterial.findUnique({ where: { id: materialId } });
    if (!material) throw new NotFoundException('Материал не найден');
    await this.prisma.workMaterial.delete({ where: { id: materialId } });
    return this.getSubmissions(material.workId);
  }
}
