'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Calendar,
  ClipboardList,
  FileText,
  BarChart3,
  Users,
  Zap,
  BookOpen,
} from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-zinc-200">
        <div className="mx-auto max-w-7xl flex items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <div className="text-lg font-semibold text-zinc-900">Электронный журнал</div>
          </div>
          <Link href="/auth/login">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">Вход</Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="max-w-3xl">
          <h1 className="text-5xl font-bold text-zinc-900 leading-tight mb-6 animate-slide-up">
            Простая система управления учебным процессом
          </h1>
          <p className="text-xl text-zinc-600 mb-8 animate-slide-up leading-relaxed" style={{ animationDelay: '0.1s' }}>
            Для студентов и преподавателей. Расписание, оценки, лабораторные работы — всё в одном месте.
          </p>
          <div className="flex gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Link href="/auth/login">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white">
                Начать
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button size="lg" variant="outline" className="border-zinc-300 text-zinc-900 hover:bg-zinc-50">
                Узнать больше
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="mx-auto max-w-7xl px-6 py-20 border-t border-zinc-200">
        <h2 className="text-3xl font-bold text-zinc-900 mb-12">Возможности</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              icon: Calendar,
              title: 'Расписание',
              desc: 'Актуальное расписание на неделю с информацией о кабинетах и преподавателях',
            },
            {
              icon: ClipboardList,
              title: 'Электронный журнал',
              desc: 'Таблица с оценками, пропусками и опозданиями по каждому предмету',
            },
            {
              icon: FileText,
              title: 'Лабораторные работы',
              desc: 'Загрузка решений, получение оценок и комментариев от преподавателя',
            },
            {
              icon: BarChart3,
              title: 'Статистика',
              desc: 'Просмотр средней оценки, количества пропусков и динамики успеваемости',
            },
            {
              icon: Users,
              title: 'Командные работы',
              desc: 'Выполнение проектов в малых группах с управлением составом команды',
            },
            {
              icon: Zap,
              title: 'Быстро и надёжно',
              desc: 'Интуитивный интерфейс и быстрая загрузка данных на любом устройстве',
            },
          ].map((feature, i) => {
            const Icon = feature.icon;
            return (
              <div
                key={i}
                className="p-6 rounded-lg border border-zinc-200 bg-zinc-50 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <Icon className="h-8 w-8 text-blue-600 mb-4" />
                <h3 className="font-semibold text-zinc-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-zinc-600">{feature.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* For Students & Teachers */}
      <section className="mx-auto max-w-7xl px-6 py-20 border-t border-zinc-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Students */}
          <div>
            <div className="mb-6">
              <div className="text-4xl mb-3">🎓</div>
              <h2 className="text-2xl font-bold text-zinc-900">Для студентов</h2>
            </div>
            <ul className="space-y-4">
              {[
                'Просмотр расписания на неделю',
                'Отслеживание оценок в реальном времени',
                'Загрузка решений лабораторных работ',
                'Получение комментариев преподавателей',
                'Командное выполнение проектов',
              ].map((item, i) => (
                <li key={i} className="flex gap-3 text-zinc-700">
                  <span className="text-blue-600 mt-1">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link href="/auth/login">
              <Button className="mt-8 w-full bg-blue-600 hover:bg-blue-700 text-white">
                Войти как студент
              </Button>
            </Link>
          </div>

          {/* Teachers */}
          <div>
            <div className="mb-6">
              <div className="text-4xl mb-3">👨‍🏫</div>
              <h2 className="text-2xl font-bold text-zinc-900">Для преподавателей</h2>
            </div>
            <ul className="space-y-4">
              {[
                'Ведение электронного журнала',
                'Выставка оценок и учёт пропусков',
                'Создание лабораторных работ',
                'Проверка работ студентов',
                'Анализ успеваемости группы',
              ].map((item, i) => (
                <li key={i} className="flex gap-3 text-zinc-700">
                  <span className="text-blue-600 mt-1">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link href="/auth/login">
              <Button className="mt-8 w-full bg-blue-600 hover:bg-blue-700 text-white">
                Войти как преподаватель
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Demo Section */}
      <section className="mx-auto max-w-7xl px-6 py-20 border-t border-zinc-200">
        <h2 className="text-3xl font-bold text-zinc-900 mb-8">Тестовые аккаунты</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            {
              title: 'Студент',
              email: 'student@mail.com',
              password: 'pass',
            },
            {
              title: 'Преподаватель',
              email: 'teacher@mail.com',
              password: 'pass',
            },
          ].map((acc, i) => (
            <div key={i} className="p-6 rounded-lg border border-zinc-200 bg-zinc-50">
              <h3 className="font-semibold text-zinc-900 mb-4">{acc.title}</h3>
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-zinc-500 uppercase">Email</p>
                  <p className="font-mono text-sm text-zinc-900">{acc.email}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500 uppercase">Пароль</p>
                  <p className="font-mono text-sm text-zinc-900">{acc.password}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-200 bg-zinc-50">
        <div className="mx-auto max-w-7xl px-6 py-8 text-center text-sm text-zinc-500">
          © 2026 Электронный журнал. Все права защищены.
        </div>
      </footer>
    </div>
  );
}
