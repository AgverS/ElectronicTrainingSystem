import { NextRequest, NextResponse } from 'next/server';

const submissions = [
  {
    id: 1,
    workId: 1,
    studentId: 1,
    studentName: 'Иван Сидоров',
    fileUrl: '#',
    fileName: 'lab1.pdf',
    submittedAt: new Date(Date.now() - 172800000).toISOString(),
    grade: 5,
    comment: 'Отлично!',
    teammates: [{ id: 4, name: 'Мария Новикова' }],
  },
  {
    id: 2,
    workId: 1,
    studentId: 2,
    studentName: 'Александр Петров',
    fileUrl: '#',
    fileName: 'solution.pdf',
    submittedAt: new Date(Date.now() - 86400000).toISOString(),
    grade: null,
    comment: null,
    teammates: [{ id: 3, name: 'Петр Смирнов' }],
  },
];

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return NextResponse.json({
    id: Number(id),
    subjectId: 1,
    subjectName: 'Математика',
    title: 'Лабораторная работа №1',
    type: 'lab',
    deadline: new Date(Date.now() + 604800000).toISOString().slice(0, 10),
    isTeamWork: true,
    maxTeamSize: 2,
    submissions,
  });
}
