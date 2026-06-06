import { NextRequest, NextResponse } from 'next/server';

interface SubjectOverview {
  id: number;
  name: string;
  averageGrade: number | string;
  recentGrades: (number | null)[];
  absences: number;
  lates: number;
}

// Mock data - maps lessons to subjects
const lessonToSubject: Record<number, { id: number; name: string }> = {
  1: { id: 1, name: 'Математика' },
  2: { id: 1, name: 'Математика' },
  3: { id: 2, name: 'Физика' },
  4: { id: 2, name: 'Физика' },
  5: { id: 1, name: 'Математика' },
  6: { id: 3, name: 'Программирование' },
  7: { id: 3, name: 'Программирование' },
  8: { id: 3, name: 'Программирование' },
};

const mockJournal = {
  lessons: [
    { id: 1, date: new Date(Date.now() - 604800000).toISOString().slice(0, 10), type: 'lecture', topic: 'Интегралы' },
    { id: 2, date: new Date(Date.now() - 518400000).toISOString().slice(0, 10), type: 'practice', topic: 'Производные' },
    { id: 3, date: new Date(Date.now() - 432000000).toISOString().slice(0, 10), type: 'lab', topic: 'Вычисления' },
    { id: 4, date: new Date(Date.now() - 345600000).toISOString().slice(0, 10), type: 'test', topic: 'Контрольная по физике' },
    { id: 5, date: new Date(Date.now() - 259200000).toISOString().slice(0, 10), type: 'lecture', topic: 'Пределы' },
    { id: 6, date: new Date(Date.now() - 172800000).toISOString().slice(0, 10), type: 'practice', topic: 'Алгоритмы' },
    { id: 7, date: new Date(Date.now() - 86400000).toISOString().slice(0, 10), type: 'lab', topic: 'Структуры данных' },
    { id: 8, date: new Date().toISOString().slice(0, 10), type: 'lecture', topic: 'ООП' },
  ],
  cells: [
    { studentId: 2, lessonId: 1, grade: 4, attendance: 'present' },
    { studentId: 2, lessonId: 2, grade: 5, attendance: 'present' },
    { studentId: 2, lessonId: 3, grade: 3, attendance: 'late' },
    { studentId: 2, lessonId: 4, grade: 2, attendance: 'absent' },
    { studentId: 2, lessonId: 5, grade: 4, attendance: 'present' },
    { studentId: 2, lessonId: 6, grade: 5, attendance: 'present' },
    { studentId: 2, lessonId: 7, grade: 4, attendance: 'present' },
    { studentId: 2, lessonId: 8, grade: null, attendance: 'present' },
  ],
};

export async function GET() {
  const subjectMap = new Map<number, SubjectOverview>();

  // Group cells by subject
  mockJournal.cells.forEach((cell) => {
    const subject = lessonToSubject[cell.lessonId];
    if (!subject) return;

    if (!subjectMap.has(subject.id)) {
      subjectMap.set(subject.id, {
        id: subject.id,
        name: subject.name,
        averageGrade: '—',
        recentGrades: [],
        absences: 0,
        lates: 0,
      });
    }

    const stats = subjectMap.get(subject.id)!;
    if (cell.grade !== null) {
      stats.recentGrades.push(cell.grade);
    }
    if (cell.attendance === 'absent') {
      stats.absences++;
    }
    if (cell.attendance === 'late') {
      stats.lates++;
    }
  });

  // Calculate average grades
  subjectMap.forEach((subject) => {
    if (subject.recentGrades.length > 0) {
      const avg = subject.recentGrades.reduce((a, b) => a + b, 0) / subject.recentGrades.length;
      subject.averageGrade = avg.toFixed(1);
    }
  });

  return NextResponse.json(Array.from(subjectMap.values()));
}
