import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SubjectsService {
  constructor(private prisma: PrismaService) {}

  async getSubjectWithWorks(subjectId: number) {
    const subject = await this.prisma.subject.findUniqueOrThrow({
      where: { id: subjectId },
      include: { works: { orderBy: { createdAt: 'desc' } } },
    });

    return {
      id: subject.id,
      name: subject.name,
      teacherId: subject.teacherId,
      works: subject.works,
    };
  }

  async getStudentSubjectDetail(subjectId: number, studentId: number) {
    const subject = await this.prisma.subject.findUniqueOrThrow({
      where: { id: subjectId },
      include: {
        works: { orderBy: { createdAt: 'desc' } },
        teacher: { select: { name: true } },
      },
    });

    const submissions = await this.prisma.submission.findMany({
      where: {
        studentId,
        work: { subjectId },
      },
      include: { teammates: true },
    });

    return {
      id: subject.id,
      name: subject.name,
      teacherName: subject.teacher.name,
      works: subject.works,
      submissions: submissions.map((s) => ({
        id: s.id,
        workId: s.workId,
        studentId: s.studentId,
        fileUrl: s.fileUrl,
        fileName: s.fileName,
        grade: s.grade,
        comment: s.comment,
        submittedAt: s.submittedAt,
        teammates: s.teammates.map((t) => ({ id: t.studentId, name: t.studentName })),
      })),
    };
  }

  async getStudentOverview(studentId: number) {
    const student = await this.prisma.user.findUnique({
      where: { id: studentId },
    });
    if (!student?.groupId) return [];

    const lessons = await this.prisma.scheduleLesson.findMany({
      where: { groupId: student.groupId },
      include: { subject: { include: { teacher: { select: { name: true } } } } },
    });

    const entries = await this.prisma.journalEntry.findMany({
      where: {
        studentId,
        lessonId: { in: lessons.map((l) => l.id) },
      },
    });

    const subjectMap = new Map<
      number,
      {
        id: number;
        name: string;
        teacherName: string;
        grades: number[];
        absences: number;
        lates: number;
      }
    >();

    for (const lesson of lessons) {
      const s = lesson.subject;
      if (!subjectMap.has(s.id)) {
        subjectMap.set(s.id, {
          id: s.id,
          name: s.name,
          teacherName: s.teacher.name,
          grades: [],
          absences: 0,
          lates: 0,
        });
      }
      const entry = entries.find((e) => e.lessonId === lesson.id);
      if (entry) {
        const stats = subjectMap.get(s.id)!;
        if (entry.grade) stats.grades.push(entry.grade);
        if (entry.attendance === 'absent') stats.absences++;
        if (entry.attendance === 'late') stats.lates++;
      }
    }

    return Array.from(subjectMap.values()).map((s) => ({
      id: s.id,
      name: s.name,
      teacherName: s.teacherName,
      averageGrade:
        s.grades.length > 0
          ? (s.grades.reduce((a, b) => a + b, 0) / s.grades.length).toFixed(1)
          : '—',
      recentGrades: s.grades.slice(-5),
      absences: s.absences,
      lates: s.lates,
    }));
  }
}
