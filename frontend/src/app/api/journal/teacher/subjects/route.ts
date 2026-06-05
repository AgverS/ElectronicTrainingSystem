import { NextResponse } from 'next/server';

const subjects = [
  { subjectId: 1, subjectName: 'Математика', groupId: 101, groupName: 'ПИ-22' },
  { subjectId: 2, subjectName: 'Физика', groupId: 102, groupName: 'ПИ-23' },
];

export async function GET() {
  return NextResponse.json(subjects);
}
