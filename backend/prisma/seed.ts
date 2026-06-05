import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // Groups
  const group1 = await prisma.group.create({
    data: { name: 'ПИ-22' },
  });

  // Users
  const teacher = await prisma.user.create({
    data: {
      email: 'teacher@mail.com',
      name: 'Иван Иванов',
      passwordHash: await bcrypt.hash('pass', 10),
      role: 'teacher',
    },
  });

  const student = await prisma.user.create({
    data: {
      email: 'student@mail.com',
      name: 'Александр Петров',
      passwordHash: await bcrypt.hash('pass', 10),
      role: 'student',
      groupId: group1.id,
    },
  });

  // Subject
  const subject = await prisma.subject.create({
    data: {
      name: 'Математика',
      teacherId: teacher.id,
    },
  });

  // Schedule Lesson
  const today = new Date().toISOString().slice(0, 10);
  const lesson = await prisma.scheduleLesson.create({
    data: {
      subjectId: subject.id,
      groupId: group1.id,
      date: today,
      startTime: '09:00:00',
      endTime: '10:30:00',
      room: '301',
      type: 'lecture',
    },
  });

  // Work
  const work = await prisma.subjectWork.create({
    data: {
      subjectId: subject.id,
      title: 'Лабораторная работа №1',
      type: 'lab',
      deadline: new Date(Date.now() + 604800000).toISOString().slice(0, 10),
      isTeamWork: false,
    },
  });

  console.log('Seeding done!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
