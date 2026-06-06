import { NextRequest, NextResponse } from 'next/server';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  console.log('Updating work:', body);

  return NextResponse.json({
    id: Number(id),
    subjectId: body.subjectId,
    title: body.title,
    type: body.type,
    deadline: body.deadline,
    description: body.description,
    isTeamWork: body.isTeamWork,
    maxTeamSize: body.maxTeamSize,
  });
}
