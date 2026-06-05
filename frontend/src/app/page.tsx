'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BookOpen,
  Calendar,
  ClipboardList,
  FileText,
  BarChart3,
  Users,
  CheckCircle,
  ArrowRight,
} from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      {/* Header */}
      <header className="border-b bg-white/50 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold text-zinc-900">Электронный журнал</span>
          </div>
          <Link href="/auth/login">
            <Button variant="outline">Вход</Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl space-y-12 px-6 py-20">
        <div className="space-y-6 text-center">
          <h1 className="text-5xl font-bold text-zinc-900">
            Современная система управления учебным процессом
          </h1>
          <p className="mx-auto max-w-2xl text-xl text-zinc-600">
            Единая платформа для студентов и преподавателей. Расписание, оценки, домашние задания
            и сдача работ — всё в одном месте.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <Link href="/auth/login?role=student">
              <Button size="lg" className="gap-2">
                Войти как студент <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/auth/login?role=teacher">
              <Button size="lg" variant="outline" className="gap-2">
                Войти как преподаватель <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: <Calendar className="h-6 w-6" />,
              title: 'Расписание',
              desc: 'Актуальное расписание на неделю с информацией о кабинетах и преподавателях',
            },
            {
              icon: <ClipboardList className="h-6 w-6" />,
              title: 'Электронный журнал',
              desc: 'Таблица с оценками, пропусками и опозданиями по каждому предмету',
            },
            {
              icon: <FileText className="h-6 w-6" />,
              title: 'Лабораторные работы',
              desc: 'Загрузка решений, получение оценок и комментариев от преподавателя',
            },
            {
              icon: <BarChart3 className="h-6 w-6" />,
              title: 'Статистика',
              desc: 'Просмотр средней оценки, количества пропусков и динамики успеваемости',
            },
            {
              icon: <Users className="h-6 w-6" />,
              title: 'Командные работы',
              desc: 'Выполнение проектов в малых группах с управлением составом команды',
            },
            {
              icon: <CheckCircle className="h-6 w-6" />,
              title: 'Уведомления',
              desc: 'Получайте оповещения о новых оценках, комментариях и предстоящих сроках',
            },
          ].map((feature, i) => (
            <Card key={i} className="border-zinc-200 bg-white hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start gap-3">
                  <div className="text-blue-600">{feature.icon}</div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-zinc-600">{feature.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* For Students */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-blue-600" />
                Для студентов
              </CardTitle>
              <CardDescription>Всё что нужно для учёбы</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm">Просмотр актуального расписания</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm">Отслеживание оценок в реальном времени</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm">Загрузка решений лабораторных работ</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm">Получение комментариев от преподавателей</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm">Командное выполнение проектов</span>
              </div>
              <Link href="/auth/login" className="block pt-2">
                <Button className="w-full" variant="default">
                  Войти в кабинет
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-purple-600" />
                Для преподавателей
              </CardTitle>
              <CardDescription>Эффективное управление процессом</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm">Ведение электронного журнала</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm">Быстрая выставка оценок и учёт пропусков</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm">Создание и управление лабораторными работами</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm">Проверка работ студентов с комментариями</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm">Анализ успеваемости группы и отдельных студентов</span>
              </div>
              <Link href="/auth/login" className="block pt-2">
                <Button className="w-full bg-purple-600 hover:bg-purple-700">
                  Войти в кабинет
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Demo Accounts */}
        <Card className="border-amber-200 bg-amber-50">
          <CardHeader>
            <CardTitle className="text-amber-900">Тестовые аккаунты для демо</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2 rounded-lg bg-white p-4">
                <p className="font-semibold text-zinc-900">Студент</p>
                <p className="text-sm font-mono text-zinc-600">
                  Email: <span className="font-bold">student@mail.com</span>
                </p>
                <p className="text-sm font-mono text-zinc-600">
                  Пароль: <span className="font-bold">pass</span>
                </p>
              </div>
              <div className="space-y-2 rounded-lg bg-white p-4">
                <p className="font-semibold text-zinc-900">Преподаватель</p>
                <p className="text-sm font-mono text-zinc-600">
                  Email: <span className="font-bold">teacher@mail.com</span>
                </p>
                <p className="text-sm font-mono text-zinc-600">
                  Пароль: <span className="font-bold">pass</span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white/50 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-6 py-8 text-center text-sm text-zinc-500">
          <p>© 2026 Электронный журнал. Все права защищены.</p>
        </div>
      </footer>
    </div>
  );
}
