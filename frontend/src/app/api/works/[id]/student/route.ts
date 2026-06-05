import { NextRequest, NextResponse } from 'next/server';
import type { SubjectWork, Submission } from '@/types';

const workData: SubjectWork & { subjectName: string; submission?: Submission } = {
  id: 1,
  subjectId: 1,
  subjectName: 'Математика',
  title: 'Лабораторная работа №1',
  type: 'lab',
  deadline: new Date(Date.now() + 604800000).toISOString().slice(0, 10),
  description:
    'Вычислите следующие интегралы:\n1. ∫x²dx\n2. ∫sin(x)dx\n3. ∫e^x dx\n\nОформите решение в PDF',
  isTeamWork: true,
  maxTeamSize: 2,
  materials: ['https://example.com/integral-theory.pdf', 'https://example.com/examples.pdf'],
  submission: {
    id: 1,
    workId: 1,
    studentId: 2,
    studentName: 'Александр Петров',
    fileUrl: '#',
    fileName: 'solution.pdf',
    submittedAt: new Date().toISOString(),
    grade: null,
    comment: null,
    teammates: [{ id: 3, name: 'Иван Сидоров' }],
  },
};

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  return NextResponse.json(workData);
}
