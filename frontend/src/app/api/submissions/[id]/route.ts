import { NextRequest, NextResponse } from 'next/server';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  console.log('Updating submission:', body);

  return NextResponse.json({
    id: Number(id),
    workId: 1,
    studentId: 2,
    studentName: 'Александр Петров',
    fileUrl: '#',
    fileName: 'solution.pdf',
    submittedAt: new Date().toISOString(),
    grade: body.grade ?? null,
    comment: body.comment ?? null,
    teammates: [{ id: 3, name: 'Иван Сидоров' }],
  });
}
