import { NextRequest, NextResponse } from 'next/server';
import type { JournalData } from '@/types';

const data: JournalData = {
  lessons: [
    { id: 1, date: new Date(Date.now() - 604800000).toISOString().slice(0, 10), type: 'lecture', topic: 'Интегралы' },
    { id: 2, date: new Date(Date.now() - 518400000).toISOString().slice(0, 10), type: 'practice', topic: 'Производные' },
    { id: 3, date: new Date(Date.now() - 432000000).toISOString().slice(0, 10), type: 'lab', topic: 'Вычисления' },
    { id: 4, date: new Date(Date.now() - 345600000).toISOString().slice(0, 10), type: 'test', topic: 'Контрольная' },
    { id: 5, date: new Date().toISOString().slice(0, 10), type: 'lecture', topic: 'Пределы' },
  ],
  students: [{ id: 2, name: 'Александр Петров', isExpelled: false, isNew: false }],
  cells: [
    { studentId: 2, lessonId: 1, grade: 4, attendance: 'present' },
    { studentId: 2, lessonId: 2, grade: 5, attendance: 'present' },
    { studentId: 2, lessonId: 3, grade: 3, attendance: 'late' },
    { studentId: 2, lessonId: 4, grade: null, attendance: 'absent' },
    { studentId: 2, lessonId: 5, grade: null, attendance: 'present' },
  ],
};

export async function GET() {
  return NextResponse.json(data);
}
