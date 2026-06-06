import { NextRequest, NextResponse } from 'next/server';
import type { SubjectWork, Submission } from '@/types';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const formData = await req.formData();
  const file = formData.get('file');

  if (!file) {
    return NextResponse.json({ message: 'Файл не загружен' }, { status: 400 });
  }

  const submission: SubjectWork & { submission?: Submission } = {
    id: Number(id),
    subjectId: 1,
    title: 'Лабораторная работа №1',
    type: 'lab',
    deadline: new Date(Date.now() + 604800000).toISOString().slice(0, 10),
    description: 'Вычислите интегралы',
    isTeamWork: true,
    maxTeamSize: 2,
    materials: ['https://example.com/theory.pdf'],
    submission: {
      id: 999,
      workId: Number(id),
      studentId: 2,
      studentName: 'Александр Петров',
      fileUrl: 'https://example.com/solution.pdf',
      fileName: (file as File).name,
      submittedAt: new Date().toISOString(),
      grade: null,
      comment: undefined,
      teammates: [{ id: 3, name: 'Иван Сидоров' }],
    },
  };

  return NextResponse.json(submission);
}
