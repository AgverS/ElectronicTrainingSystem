import { NextRequest, NextResponse } from 'next/server';
import type { ScheduleLesson } from '@/types';

const lessons: ScheduleLesson[] = [
  {
    id: 1,
    subjectId: 1,
    subjectName: 'Математика',
    teacherName: 'Иван Иванов',
    groupId: 101,
    groupName: 'ПИ-22',
    date: new Date().toISOString().slice(0, 10),
    startTime: '09:00:00',
    endTime: '10:30:00',
    room: '301',
    type: 'lecture',
  },
  {
    id: 2,
    subjectId: 2,
    subjectName: 'Физика',
    teacherName: 'Петр Петров',
    groupId: 101,
    groupName: 'ПИ-22',
    date: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    startTime: '10:45:00',
    endTime: '12:15:00',
    room: '203',
    type: 'lab',
  },
  {
    id: 3,
    subjectId: 1,
    subjectName: 'Математика',
    teacherName: 'Иван Иванов',
    groupId: 101,
    groupName: 'ПИ-22',
    date: new Date(Date.now() + 172800000).toISOString().slice(0, 10),
    startTime: '11:00:00',
    endTime: '12:30:00',
    room: '305',
    type: 'practice',
  },
];

export async function GET(req: NextRequest) {
  const from = req.nextUrl.searchParams.get('from');
  const to = req.nextUrl.searchParams.get('to');

  let result = lessons;
  if (from && to) {
    result = lessons.filter((l) => l.date >= from && l.date <= to);
  }

  return NextResponse.json(result);
}
