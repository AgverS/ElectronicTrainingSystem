import { NextRequest, NextResponse } from 'next/server';
import type { AuthResponse } from '@/types';

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();

  if (!email || !password) {
    return NextResponse.json({ message: 'Требуются email и пароль' }, { status: 400 });
  }

  const user = {
    id: email.includes('teacher') ? 1 : 2,
    name: email.includes('teacher') ? 'Иван Иванов' : 'Александр Петров',
    email,
    role: email.includes('teacher') ? 'teacher' : 'student',
    groupId: email.includes('teacher') ? undefined : 101,
  };

  const token = Buffer.from(JSON.stringify(user)).toString('base64');
  const response: AuthResponse = { token, user };

  return NextResponse.json(response);
}
