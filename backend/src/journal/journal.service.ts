import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

// Standard "пара" time slots, hardcoded as required by the spec.
export const TIME_SLOTS: Record<string, { startTime: string; endTime: string }> = {
  '1': { startTime: '09:00:00', endTime: '10:30:00' },
  '2': { startTime: '10:45:00', endTime: '12:15:00' },
  '3': { startTime: '13:00:00', endTime: '14:30:00' },
  '4': { startTime: '14:45:00', endTime: '16:15:00' },
  '5': { startTime: '16:30:00', endTime: '18:00:00' },
};

@Injectable()
export class JournalService {
  constructor(private prisma: PrismaService) {}

  async getStudentJournal(studentId: number) {
    const student = await this.prisma.user.findUnique({
      where: { id: studentId },
      include: { group: true },
    });

    const groupId = student?.groupId;
    if (!groupId) {
      return { lessons: [], students: [], cells: [] };
    }

    const lessons = await this.prisma.scheduleLesson.findMany({
      where: { groupId },
      include: { subject: { select: { id: true, name: true } } },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });

    const entries = await this.prisma.journalEntry.findMany({
      where: {
        studentId,
        lessonId: { in: lessons.map((l) => l.id) },
      },
    });

    return {
      lessons: lessons.map((l) => ({
        id: l.id,
        date: l.date,
        type: l.type,
        subjectId: l.subject.id,
        subjectName: l.subject.name,
      })),
      students: [
        {
          id: studentId,
          name: student?.name ?? 'Студент',
          isExpelled: student?.isExpelled ?? false,
          isNew: student?.isNew ?? false,
        },
      ],
      cells: entries.map((e) => ({
        studentId: e.studentId,
        lessonId: e.lessonId,
        grade: e.grade,
        attendance: e.attendance,
      })),
    };
  }

  async updateCell(studentId: number, lessonId: number, grade?: number | null, attendance?: string) {
    if (grade !== undefined && grade !== null && (grade < 1 || grade > 5 || !Number.isInteger(grade))) {
      throw new BadRequestException('Оценка должна быть целым числом от 1 до 5');
    }
    if (attendance && !['present', 'absent', 'late'].includes(attendance)) {
      throw new BadRequestException('Недопустимый статус посещения');
    }
    return this.prisma.journalEntry.upsert({
      where: { lessonId_studentId: { lessonId, studentId } },
      update: { grade: grade ?? null, attendance },
      create: { lessonId, studentId, grade: grade ?? null, attendance },
    });
  }

  /**
   * Auto-detect lateness from an arrival time against the lesson's hardcoded
   * start time. Arrival strictly after start (with a small grace) => 'late'.
   */
  async markArrival(studentId: number, lessonId: number, arrivalTime: string) {
    const lesson = await this.prisma.scheduleLesson.findUnique({ where: { id: lessonId } });
    if (!lesson) throw new BadRequestException('Занятие не найдено');
    const arrival = this.toMinutes(arrivalTime);
    const start = this.toMinutes(lesson.startTime);
    const end = this.toMinutes(lesson.endTime);
    let attendance: 'present' | 'late' | 'absent';
    if (arrival > end) attendance = 'absent';
    else if (arrival > start) attendance = 'late';
    else attendance = 'present';
    return this.prisma.journalEntry.upsert({
      where: { lessonId_studentId: { lessonId, studentId } },
      update: { attendance },
      create: { lessonId, studentId, attendance },
    });
  }

  private toMinutes(time: string): number {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + (m || 0);
  }

  async getTeacherSubjects(teacherId: number) {
    const subjects = await this.prisma.subject.findMany({
      where: { teacherId },
      include: {
        lessons: {
          include: { group: true },
          distinct: ['groupId'],
        },
      },
    });

    const result: Array<{ subjectId: number; subjectName: string; groupId: number; groupName: string }> = [];
    for (const subject of subjects) {
      if (subject.lessons.length === 0) {
        result.push({
          subjectId: subject.id,
          subjectName: subject.name,
          groupId: 0,
          groupName: '—',
        });
      } else {
        for (const lesson of subject.lessons) {
          result.push({
            subjectId: subject.id,
            subjectName: subject.name,
            groupId: lesson.groupId,
            groupName: lesson.group.name,
          });
        }
      }
    }
    return result;
  }

  async getTeacherJournal(subjectId: number, groupId: number) {
    const lessons = await this.prisma.scheduleLesson.findMany({
      where: { subjectId, groupId },
      orderBy: { date: 'asc' },
    });

    const students = await this.prisma.user.findMany({
      where: { groupId, role: 'student' },
      orderBy: { name: 'asc' },
    });

    const entries = await this.prisma.journalEntry.findMany({
      where: { lessonId: { in: lessons.map((l) => l.id) } },
    });

    return {
      lessons: lessons.map((l) => ({
        id: l.id,
        date: l.date,
        type: l.type,
        room: l.room,
        startTime: l.startTime,
        endTime: l.endTime,
      })),
      students: students.map((s) => ({
        id: s.id,
        name: s.name,
        isExpelled: s.isExpelled,
        isNew: s.isNew,
      })),
      cells: entries.map((e) => ({
        studentId: e.studentId,
        lessonId: e.lessonId,
        grade: e.grade,
        attendance: e.attendance,
      })),
    };
  }

  async addLesson(data: {
    subjectId: number;
    groupId: number;
    date: string;
    type: string;
    slot?: string;
    startTime?: string;
    endTime?: string;
    room?: string;
  }) {
    if (!data.subjectId || !data.groupId || !data.date) {
      throw new BadRequestException('Укажите предмет, группу и дату');
    }
    const slot = data.slot ? TIME_SLOTS[data.slot] : undefined;
    const lesson = await this.prisma.scheduleLesson.create({
      data: {
        subjectId: data.subjectId,
        groupId: data.groupId,
        date: data.date,
        type: data.type,
        startTime: slot?.startTime || data.startTime || '09:00:00',
        endTime: slot?.endTime || data.endTime || '10:30:00',
        room: data.room,
      },
    });

    const students = await this.prisma.user.findMany({
      where: { groupId: data.groupId, role: 'student' },
    });

    if (students.length > 0) {
      await this.prisma.journalEntry.createMany({
        data: students.map((s) => ({
          lessonId: lesson.id,
          studentId: s.id,
          attendance: 'present',
        })),
        skipDuplicates: true,
      });
    }

    return { id: lesson.id, date: lesson.date, type: lesson.type, room: lesson.room };
  }
}
