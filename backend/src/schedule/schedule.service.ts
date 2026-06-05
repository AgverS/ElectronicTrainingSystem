import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ScheduleService {
  constructor(private prisma: PrismaService) {}

  async getSchedule(from: string, to: string, userId?: number) {
    const lessons = await this.prisma.scheduleLesson.findMany({
      where: {
        date: { gte: from, lte: to },
      },
      include: { subject: true, group: true },
    });

    return lessons.map((l) => ({
      id: l.id,
      subjectId: l.subjectId,
      subjectName: l.subject.name,
      teacherName: 'Teacher', // TODO: fetch from user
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
