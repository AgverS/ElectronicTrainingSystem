import { NextRequest, NextResponse } from 'next/server';
import type { SubjectWork, Submission } from '@/types';

const works: SubjectWork[] = [
  {
    id: 1,
    subjectId: 1,
    title: 'Лабораторная 1',
    type: 'lab',
    deadline: new Date(Date.now() - 86400000).toISOString().slice(0, 10),
    isTeamWork: false,
  },
  {
    id: 2,
    subjectId: 1,
    title: 'Лабораторная 2',
    type: 'lab',
    deadline: new Date(Date.now() + 604800000).toISOString().slice(0, 10),
    isTeamWork: true,
    maxTeamSize: 2,
  },
];

const submissions: Submission[] = [
  {
    id: 1,
    workId: 1,
    studentId: 2,
    fileUrl: '#',
    fileName: 'solution.pdf',
    submittedAt: new Date(Date.now() - 172800000).toISOString(),
    grade: 4,
    comment: 'Хорошая работа, но есть ошибки в интеграле 3',
  },
];

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  return NextResponse.json({
    id: Number(id),
    name: 'Математика',
    teacherName: 'Иван Иванов',
    works,
    submissions,
  });
}
