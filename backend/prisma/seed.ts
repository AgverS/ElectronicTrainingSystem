import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // Clear existing data
  await prisma.submission.deleteMany();
  await prisma.workMaterial.deleteMany();
  await prisma.teamMember.deleteMany();
  await prisma.journalEntry.deleteMany();
  await prisma.journal.deleteMany();
  await prisma.scheduleLesson.deleteMany();
  await prisma.subjectWork.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.user.deleteMany();
  await prisma.group.deleteMany();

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

  // Add more students
  const students = [student];
  for (let i = 0; i < 29; i++) {
    const s = await prisma.user.create({
      data: {
        email: `student${i + 1}@mail.com`,
        name: `Студент ${i + 2}`,
        passwordHash: await bcrypt.hash('pass', 10),
        role: 'student',
        groupId: group1.id,
      },
    });
    students.push(s);
  }

  // Subject
  const subject = await prisma.subject.create({
    data: {
      name: 'Математика',
      teacherId: teacher.id,
    },
  });

  // Schedule Lessons
  const lessons = [];
  for (let i = 0; i < 5; i++) {
    const date = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    const lesson = await prisma.scheduleLesson.create({
      data: {
        subjectId: subject.id,
        groupId: group1.id,
        date,
        startTime: '09:00:00',
        endTime: '10:30:00',
        room: '301',
        type: ['lecture', 'practice', 'lab', 'test', 'lecture'][i] as any,
      },
    });
    lessons.push(lesson);
  }

  // Add grades for all students
  for (const s of students) {
    for (const lesson of lessons) {
      const grade = Math.floor(Math.random() * 5) + 1;
      const attendance = ['present', 'present', 'present', 'late', 'absent'][Math.floor(Math.random() * 5)] as any;

      await prisma.journalEntry.create({
        data: {
          studentId: s.id,
          lessonId: lesson.id,
          grade: Math.random() > 0.2 ? grade : null,
          attendance,
        },
      });
    }
  }

  // Works
  for (let i = 0; i < 3; i++) {
    await prisma.subjectWork.create({
      data: {
        subjectId: subject.id,
        title: `Лабораторная работа №${i + 1}`,
        type: 'lab',
        deadline: new Date(Date.now() + (i + 1) * 604800000).toISOString().slice(0, 10),
        isTeamWork: false,
      },
    });
  }

  console.log('✅ Seeding done! Database has:');
  console.log(`- ${students.length} students`);
  console.log(`- ${lessons.length} lessons`);
  console.log(`- 1 subject (Математика)`);
  console.log(`- 1 group (ПИ-22)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
