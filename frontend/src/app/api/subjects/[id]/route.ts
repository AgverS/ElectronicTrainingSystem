import { NextRequest, NextResponse } from 'next/server';
import type { SubjectWork } from '@/types';

const works: SubjectWork[] = [
  {
    id: 1,
    subjectId: 1,
    title: 'Лабораторная 1. Интегралы',
    type: 'lab',
    deadline: new Date(Date.now() + 604800000).toISOString().slice(0, 10),
    description: 'Вычислите интегралы различными методами',
    isTeamWork: false,
  },
  {
    id: 2,
    subjectId: 1,
    title: 'Лабораторная 2. Производные',
    type: 'lab',
    deadline: new Date(Date.now() + 1209600000).toISOString().slice(0, 10),
    description: 'Найдите производные функций',
    isTeamWork: true,
    maxTeamSize: 2,
  },
  {
    id: 3,
    subjectId: 1,
    title: 'Контрольная работа',
    type: 'test',
    deadline: new Date(Date.now() + 1814400000).toISOString().slice(0, 10),
    isTeamWork: false,
  },
];

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = params.id;

  return NextResponse.json({
    id: Number(id),
    name: 'Математика',
    teacherName: 'Иван Иванов',
    works: works.filter((w) => w.subjectId === Number(id)),
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const newWork: SubjectWork = {
    id: Math.max(...works.map((w) => w.id)) + 1,
    subjectId: body.subjectId,
    title: body.title,
    type: body.type,
    deadline: body.deadline,
    description: body.description,
    isTeamWork: body.isTeamWork || false,
    maxTeamSize: body.maxTeamSize,
  };
  works.push(newWork);
  return NextResponse.json(newWork);
}
