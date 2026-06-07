import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

function dateOffset(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

async function main() {
  console.log('Start seeding...');

  await prisma.teamMember.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.workMaterial.deleteMany();
  await prisma.journalEntry.deleteMany();
  await prisma.journal.deleteMany();
  await prisma.scheduleLesson.deleteMany();
  await prisma.subjectWork.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.user.deleteMany();
  await prisma.group.deleteMany();

  const hash = (p: string) => bcrypt.hash(p, 10);

  // Groups
  const [pi22, pi23] = await Promise.all([
    prisma.group.create({ data: { name: 'ПИ-22' } }),
    prisma.group.create({ data: { name: 'ПИ-23' } }),
  ]);

  // Teachers
  const [teacher1, teacher2] = await Promise.all([
    prisma.user.create({
      data: {
        email: 'teacher@mail.com',
        name: 'Иванов Иван Иванович',
        passwordHash: await hash('pass'),
        role: 'teacher',
      },
    }),
    prisma.user.create({
      data: {
        email: 'teacher2@mail.com',
        name: 'Петрова Анна Сергеевна',
        passwordHash: await hash('pass'),
        role: 'teacher',
      },
    }),
  ]);

  // Students ПИ-22
  const studentNames22 = [
    'Александров Дмитрий', 'Борисова Елена', 'Васильев Антон', 'Григорьева Ирина',
    'Дмитриев Сергей', 'Ежова Наталья', 'Зайцев Павел', 'Иванова Мария',
    'Козлов Никита', 'Лебедева Анастасия', 'Михайлов Алексей', 'Новикова Ксения',
    'Орлов Денис', 'Петров Владимир', 'Романова Валентина', 'Семёнов Кирилл',
    'Тихонова Дарья', 'Уваров Максим', 'Фёдорова Светлана', 'Харитонов Олег',
    'Цветкова Юлия', 'Чернов Артём', 'Шарапов Игорь', 'Щербакова Виктория',
    'Яковлев Роман', 'Абрамов Евгений', 'Белова Екатерина', 'Воронов Тимур',
    'Голубева Полина', 'Давыдов Константин',
  ];

  const students22 = await Promise.all(
    studentNames22.map((name, i) =>
      prisma.user.create({
        data: {
          email: `s${i + 1}@mail.com`,
          name,
          passwordHash: bcrypt.hashSync('pass', 10),
          role: 'student',
          groupId: pi22.id,
          isNew: i >= 28,
        },
      }),
    ),
  );

  // Main test student
  const mainStudent = await prisma.user.create({
    data: {
      email: 'student@mail.com',
      name: 'Петров Александр Владимирович',
      passwordHash: await hash('pass'),
      role: 'student',
      groupId: pi22.id,
    },
  });
  const allStudents22 = [...students22, mainStudent];

  // Students ПИ-23
  const studentNames23 = [
    'Смирнов Алексей', 'Кузнецова Дарья', 'Попов Владимир', 'Соколова Анна',
    'Морозов Игорь', 'Волкова Ольга', 'Алексеев Сергей', 'Лебедев Николай',
    'Комарова Татьяна', 'Никитин Андрей',
  ];
  const students23 = await Promise.all(
    studentNames23.map((name, i) =>
      prisma.user.create({
        data: {
          email: `p23s${i + 1}@mail.com`,
          name,
          passwordHash: bcrypt.hashSync('pass', 10),
          role: 'student',
          groupId: pi23.id,
        },
      }),
    ),
  );

  // Subjects
  const [math, physics, prog, db] = await Promise.all([
    prisma.subject.create({ data: { name: 'Математика', teacherId: teacher1.id } }),
    prisma.subject.create({ data: { name: 'Физика', teacherId: teacher2.id } }),
    prisma.subject.create({ data: { name: 'Программирование', teacherId: teacher1.id } }),
    prisma.subject.create({ data: { name: 'Базы данных', teacherId: teacher2.id } }),
  ]);

  // Lessons for ПИ-22 (last 8 days + next 7 days)
  type LessonType = 'lecture' | 'lab' | 'practice' | 'test';
  const lessonTemplates: Array<{ subject: typeof math; type: LessonType; startTime: string; endTime: string; room: string }> = [
    { subject: math, type: 'lecture', startTime: '09:00:00', endTime: '10:30:00', room: '301' },
    { subject: prog, type: 'practice', startTime: '10:45:00', endTime: '12:15:00', room: 'Лаб.2' },
    { subject: physics, type: 'lab', startTime: '13:00:00', endTime: '14:30:00', room: '205' },
    { subject: math, type: 'practice', startTime: '09:00:00', endTime: '10:30:00', room: '302' },
    { subject: prog, type: 'lab', startTime: '10:45:00', endTime: '12:15:00', room: 'Лаб.1' },
    { subject: db, type: 'lecture', startTime: '13:00:00', endTime: '14:30:00', room: '101' },
    { subject: math, type: 'test', startTime: '09:00:00', endTime: '10:30:00', room: '301' },
    { subject: physics, type: 'lecture', startTime: '10:45:00', endTime: '12:15:00', room: '204' },
  ];

  const pastLessons22: typeof lessonTemplates = [];
  for (let i = 7; i >= 1; i--) {
    const t = lessonTemplates[(7 - i) % lessonTemplates.length];
    pastLessons22.push({ ...t, subject: t.subject });
  }

  const createdLessons22 = await Promise.all(
    pastLessons22.map(async (t, i) => {
      try {
        return await prisma.scheduleLesson.create({
          data: {
            subjectId: t.subject.id,
            groupId: pi22.id,
            date: dateOffset(-(7 - i)),
            startTime: t.startTime,
            endTime: t.endTime,
            room: t.room,
            type: t.type,
          },
        });
      } catch {
        return null;
      }
    }),
  );

  // Today's lessons (so the "Расписание на сегодня" block on the home page has data)
  await Promise.all([
    prisma.scheduleLesson.create({ data: { subjectId: math.id, groupId: pi22.id, date: dateOffset(0), startTime: '09:00:00', endTime: '10:30:00', room: '301', type: 'lecture' } }).catch(() => null),
    prisma.scheduleLesson.create({ data: { subjectId: prog.id, groupId: pi22.id, date: dateOffset(0), startTime: '10:45:00', endTime: '12:15:00', room: 'Лаб.2', type: 'lab' } }).catch(() => null),
    prisma.scheduleLesson.create({ data: { subjectId: prog.id, groupId: pi23.id, date: dateOffset(0), startTime: '13:00:00', endTime: '14:30:00', room: 'Лаб.3', type: 'practice' } }).catch(() => null),
  ]);

  // Future lessons
  const futureLessons22 = await Promise.all([
    prisma.scheduleLesson.create({ data: { subjectId: math.id, groupId: pi22.id, date: dateOffset(1), startTime: '09:00:00', endTime: '10:30:00', room: '301', type: 'lecture' } }).catch(() => null),
    prisma.scheduleLesson.create({ data: { subjectId: prog.id, groupId: pi22.id, date: dateOffset(2), startTime: '10:45:00', endTime: '12:15:00', room: 'Лаб.2', type: 'practice' } }).catch(() => null),
    prisma.scheduleLesson.create({ data: { subjectId: physics.id, groupId: pi22.id, date: dateOffset(3), startTime: '13:00:00', endTime: '14:30:00', room: '205', type: 'lab' } }).catch(() => null),
    prisma.scheduleLesson.create({ data: { subjectId: db.id, groupId: pi22.id, date: dateOffset(4), startTime: '10:45:00', endTime: '12:15:00', room: '101', type: 'lecture' } }).catch(() => null),
    prisma.scheduleLesson.create({ data: { subjectId: math.id, groupId: pi22.id, date: dateOffset(5), startTime: '09:00:00', endTime: '10:30:00', room: '302', type: 'practice' } }).catch(() => null),
  ]);

  // Lessons for ПИ-23
  const createdLessons23 = await Promise.all([
    prisma.scheduleLesson.create({ data: { subjectId: prog.id, groupId: pi23.id, date: dateOffset(-5), startTime: '09:00:00', endTime: '10:30:00', room: 'Лаб.3', type: 'lecture' } }).catch(() => null),
    prisma.scheduleLesson.create({ data: { subjectId: prog.id, groupId: pi23.id, date: dateOffset(-3), startTime: '09:00:00', endTime: '10:30:00', room: 'Лаб.3', type: 'lab' } }).catch(() => null),
    prisma.scheduleLesson.create({ data: { subjectId: prog.id, groupId: pi23.id, date: dateOffset(-1), startTime: '09:00:00', endTime: '10:30:00', room: 'Лаб.3', type: 'practice' } }).catch(() => null),
    prisma.scheduleLesson.create({ data: { subjectId: math.id, groupId: pi23.id, date: dateOffset(-4), startTime: '10:45:00', endTime: '12:15:00', room: '301', type: 'lecture' } }).catch(() => null),
    prisma.scheduleLesson.create({ data: { subjectId: math.id, groupId: pi23.id, date: dateOffset(-2), startTime: '10:45:00', endTime: '12:15:00', room: '301', type: 'practice' } }).catch(() => null),
  ]);

  const allLessons22 = [...createdLessons22, ...futureLessons22].filter(Boolean) as NonNullable<typeof createdLessons22[0]>[];
  const pastOnly22 = createdLessons22.filter(Boolean) as NonNullable<typeof createdLessons22[0]>[];

  // Journal entries for ПИ-22 (only past lessons)
  const attendanceOpts = ['present', 'present', 'present', 'present', 'late', 'absent'] as const;
  for (const student of allStudents22) {
    for (const lesson of pastOnly22) {
      const attendance = attendanceOpts[Math.floor(Math.random() * attendanceOpts.length)];
      const hasGrade = attendance !== 'absent' && Math.random() > 0.15;
      await prisma.journalEntry.create({
        data: {
          studentId: student.id,
          lessonId: lesson.id,
          attendance,
          grade: hasGrade ? Math.floor(Math.random() * 3) + 3 : null,
        },
      }).catch(() => {});
    }
  }

  // Journal entries for ПИ-23
  const allLessons23 = [...createdLessons23].filter(Boolean) as NonNullable<typeof createdLessons23[0]>[];
  for (const student of students23) {
    for (const lesson of allLessons23) {
      const attendance = attendanceOpts[Math.floor(Math.random() * attendanceOpts.length)];
      await prisma.journalEntry.create({
        data: {
          studentId: student.id,
          lessonId: lesson.id,
          attendance,
          grade: attendance !== 'absent' && Math.random() > 0.2 ? Math.floor(Math.random() * 3) + 3 : null,
        },
      }).catch(() => {});
    }
  }

  // Works
  const mathLab1 = await prisma.subjectWork.create({ data: { subjectId: math.id, title: 'Лабораторная работа №1 — Интегралы', type: 'lab', deadline: dateOffset(-7), isTeamWork: false, description: 'Вычислить определённые интегралы по вариантам. Оформить решение в PDF.' } });
  await prisma.subjectWork.create({ data: { subjectId: math.id, title: 'Лабораторная работа №2 — Ряды', type: 'lab', deadline: dateOffset(7), isTeamWork: false, description: 'Исследовать сходимость рядов. Найти область сходимости.' } });
  await prisma.subjectWork.create({ data: { subjectId: math.id, title: 'Контрольная работа — Производные', type: 'test', deadline: dateOffset(14), isTeamWork: false } });
  const progLab1 = await prisma.subjectWork.create({ data: { subjectId: prog.id, title: 'Лабораторная работа №1 — Алгоритмы сортировки', type: 'lab', deadline: dateOffset(-5), isTeamWork: true, maxTeamSize: 2, description: 'Реализовать 3 алгоритма сортировки. Сравнить производительность.' } });
  await prisma.subjectWork.create({ data: { subjectId: prog.id, title: 'Лабораторная работа №2 — Структуры данных', type: 'lab', deadline: dateOffset(10), isTeamWork: false, description: 'Реализовать стек, очередь, двусвязный список на C++.' } });
  await prisma.subjectWork.create({ data: { subjectId: prog.id, title: 'Практическая — ООП паттерны', type: 'practice', deadline: dateOffset(3), isTeamWork: false } });
  await prisma.subjectWork.create({ data: { subjectId: db.id, title: 'Лабораторная работа №1 — ER-диаграмма', type: 'lab', deadline: dateOffset(5), isTeamWork: false, description: 'Спроектировать базу данных для предметной области.' } });
  await prisma.subjectWork.create({ data: { subjectId: physics.id, title: 'Лабораторная работа — Механика', type: 'lab', deadline: dateOffset(6), isTeamWork: false } });

  // Materials / ТЗ (theory + assignment links)
  await prisma.workMaterial.createMany({
    data: [
      { workId: mathLab1.id, url: 'https://example.com/integrals-theory.pdf', name: 'Теория: определённый интеграл' },
      { workId: mathLab1.id, url: 'https://example.com/lab1-variants.pdf', name: 'ТЗ — варианты' },
      { workId: progLab1.id, url: 'https://example.com/sorting-algorithms.pdf', name: 'Методичка: алгоритмы сортировки' },
    ],
  });

  // Sample submissions so the teacher review screen has data on first load
  await prisma.submission.create({
    data: {
      workId: mathLab1.id,
      studentId: mainStudent.id,
      fileName: 'integrals_petrov.pdf',
      fileUrl: 'https://example.com/uploads/integrals_petrov.pdf',
      submittedAt: new Date(),
      grade: 5,
      comment: 'Отличная работа, все интегралы решены верно.',
    },
  });
  await prisma.submission.create({
    data: {
      workId: mathLab1.id,
      studentId: students22[0].id,
      fileName: 'integrals_alexandrov.pdf',
      fileUrl: 'https://example.com/uploads/integrals_alexandrov.pdf',
      submittedAt: new Date(),
    },
  });
  // Team submission for the programming lab
  await prisma.submission.create({
    data: {
      workId: progLab1.id,
      studentId: mainStudent.id,
      fileName: 'sorting_team.zip',
      fileUrl: 'https://example.com/uploads/sorting_team.zip',
      submittedAt: new Date(),
      teammates: {
        create: [{ studentId: students22[1].id, studentName: students22[1].name }],
      },
    },
  });

  console.log('✅ Seeding done!');
  console.log(`- 2 groups: ПИ-22 (${allStudents22.length} students), ПИ-23 (${students23.length} students)`);
  console.log(`- 4 subjects, 2 teachers`);
  console.log(`- teacher@mail.com / pass  →  математика + программирование`);
  console.log(`- student@mail.com / pass  →  группа ПИ-22`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
