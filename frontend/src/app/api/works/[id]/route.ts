import { NextRequest, NextResponse } from 'next/server';

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await req.json();
  console.log('Updating work:', body);

  return NextResponse.json({
    id: Number(params.id),
    subjectId: body.subjectId,
    title: body.title,
    type: body.type,
    deadline: body.deadline,
    description: body.description,
    isTeamWork: body.isTeamWork,
    maxTeamSize: body.maxTeamSize,
  });
}
