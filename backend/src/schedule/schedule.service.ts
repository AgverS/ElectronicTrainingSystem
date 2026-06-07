import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ScheduleService {
  constructor(private prisma: PrismaService) {}

  async getSchedule(from: string, to: string, userId?: number, role?: string) {
    let groupId: number | undefined;
    let subjectIds: number[] | undefined;

    if (userId && role === 'student') {
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      groupId = user?.groupId ?? undefined;
    }

    if (userId && role === 'teacher') {
      const subjects = await this.prisma.subject.findMany({
        where: { teacherId: userId },
        select: { id: true },
      });
      subjectIds = subjects.map((s) => s.id);
    }

    const lessons = await this.prisma.scheduleLesson.findMany({
      where: {
        date: { gte: from, lte: to },
        ...(groupId ? { groupId } : {}),
        ...(subjectIds ? { subjectId: { in: subjectIds } } : {}),
      },
      include: {
        subject: { include: { teacher: { select: { name: true } } } },
        group: true,
      },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });

    return lessons.map((l) => ({
      id: l.id,
      subjectId: l.subjectId,
      subjectName: l.subject.name,
      teacherName: l.subject.teacher.name,
      groupId: l.groupId,
      groupName: l.group.name,
      date: l.date,
      startTime: l.startTime,
      endTime: l.endTime,
      room: l.room,
      type: l.type,
    }));
  }
}
