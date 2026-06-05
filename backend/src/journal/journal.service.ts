import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JournalService {
  constructor(private prisma: PrismaService) {}

  async getStudentJournal(studentId: number) {
    const entries = await this.prisma.journalEntry.findMany({
      where: { studentId },
      include: { lesson: { include: { subject: true } } },
    });

    const lessons = await this.prisma.scheduleLesson.findMany({
      take: 5,
      orderBy: { date: 'desc' },
    });

    return {
      lessons: lessons.map((l) => ({ id: l.id, date: l.date, type: l.type })),
      students: [{ id: studentId, name: 'Student', isExpelled: false, isNew: false }],
      cells: entries.map((e) => ({
        studentId: e.studentId,
        lessonId: e.lessonId,
        grade: e.grade,
        attendance: e.attendance,
      })),
    };
  }

  async updateCell(studentId: number, lessonId: number, grade: number, attendance: string) {
    return this.prisma.journalEntry.upsert({
      where: { lessonId_studentId: { lessonId, studentId } },
      update: { grade, attendance },
      create: { lessonId, studentId, grade, attendance },
    });
  }

  async getTeacherSubjects(teacherId: number) {
    const subjects = await this.prisma.subject.findMany({
      where: { teacherId },
      include: { lessons: true },
    });

    return subjects.map((s) => ({
      subjectId: s.id,
      subjectName: s.name,
      groupId: s.lessons[0]?.groupId || 0,
      groupName: s.lessons[0]?.group?.name || 'Group',
    }));
  }
}
