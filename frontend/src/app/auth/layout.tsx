import Link from 'next/link';
import { BookOpen, CheckCircle2 } from 'lucide-react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const features = [
    'Просмотр расписания на неделю',
    'Отслеживание оценок в реальном времени',
    'Загрузка решений лабораторных работ',
    'Получение комментариев преподавателей',
    'Анализ успеваемости и статистика',
  ];

  return (
    <div className="min-h-screen bg-white">
      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-screen">
        {/* Left Section - Features */}
        <div className="hidden lg:flex flex-col justify-center px-12 py-8 bg-gradient-to-br from-blue-50 to-blue-100 border-r border-zinc-200">
          <div className="max-w-lg">
            <div className="mb-12">
              <Link href="/" className="inline-flex items-center gap-3 hover:opacity-80 transition-opacity">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-600">
                  <BookOpen className="h-7 w-7 text-white" />
                </div>
                <div>
                  <div className="text-xl font-bold text-zinc-900">Электронный журнал</div>
                  <div className="text-xs text-zinc-600">Управление учебным процессом</div>
                </div>
              </Link>
            </div>

            <div className="mb-4">
              <h2 className="text-3xl font-bold text-zinc-900 mb-2">Начните прямо сейчас</h2>
              <p className="text-lg text-zinc-600">Легко управляйте расписанием, оценками и работами</p>
            </div>

            <div className="space-y-4 mt-12">
              {features.map((feature, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span className="text-zinc-700">{feature}</span>
                </div>
              ))}
            </div>

            <div className="mt-12 pt-8 border-t border-blue-200">
              <p className="text-sm text-zinc-600 mb-4">Тестовые аккаунты для демо:</p>
              <div className="space-y-2">
                <div className="p-3 bg-white rounded-lg border border-zinc-200">
                  <p className="text-xs text-zinc-500">Студент</p>
                  <p className="font-mono text-sm text-zinc-900">student@mail.com / pass</p>
                </div>
                <div className="p-3 bg-white rounded-lg border border-zinc-200">
                  <p className="text-xs text-zinc-500">Преподаватель</p>
                  <p className="font-mono text-sm text-zinc-900">teacher@mail.com / pass</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Section - Form */}
        <div className="flex flex-col justify-center items-center px-6 py-12 lg:px-12">
          <div className="w-full max-w-sm">
            {/* Mobile Logo */}
            <Link href="/" className="lg:hidden flex justify-center mb-8 group">
              <div className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600">
                  <BookOpen className="h-5 w-5 text-white" />
                </div>
                <div className="text-sm font-semibold text-zinc-900">Электронный журнал</div>
              </div>
            </Link>

            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
