import { NextRequest, NextResponse } from 'next/server';
import type { JournalData } from '@/types';

const data: JournalData = {
  lessons: [
    { id: 1, date: new Date(Date.now() - 604800000).toISOString().slice(0, 10), type: 'lecture', topic: 'Тема 1' },
    { id: 2, date: new Date(Date.now() - 518400000).toISOString().slice(0, 10), type: 'practice', topic: 'Тема 2' },
    { id: 3, date: new Date(Date.now() - 432000000).toISOString().slice(0, 10), type: 'lab', topic: 'Тема 3' },
  ],
  students: [
    { id: 1, name: 'Иван Сидоров', isExpelled: false, isNew: false },
    { id: 2, name: 'Мария Новикова', isExpelled: false, isNew: true },
    { id: 3, name: 'Петр Смирнов', isExpelled: true, isNew: false },
  ],
  cells: [
    { studentId: 1, lessonId: 1, grade: 5, attendance: 'present' },
    { studentId: 1, lessonId: 2, grade: 4, attendance: 'present' },
    { studentId: 2, lessonId: 1, grade: null, attendance: 'absent' },
    { studentId: 2, lessonId: 2, grade: 3, attendance: 'late' },
    { studentId: 2, lessonId: 3, grade: null, attendance: 'present' },
    { studentId: 3, lessonId: 1, grade: 2, attendance: 'present' },
  ],
};

export async function GET(req: NextRequest) {
  const subjectId = req.nextUrl.searchParams.get('subjectId');
  const groupId = req.nextUrl.searchParams.get('groupId');

  // В реальном приложении здесь будут отфильтрованные данные
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  console.log('Creating lesson:', body);
  const newLesson = {
    id: Math.max(...data.lessons.map((l) => l.id)) + 1,
    date: body.date || new Date().toISOString().slice(0, 10),
    type: body.type || 'lecture',
    topic: 'Новое занятие',
  };
  data.lessons.push(newLesson);
  return NextResponse.json(newLesson);
}
