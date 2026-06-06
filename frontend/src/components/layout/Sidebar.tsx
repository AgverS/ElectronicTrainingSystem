'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { BookOpen, Calendar, ClipboardList, FlaskConical, LogOut, User, BarChart3, Library, Users } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

const studentNav: NavItem[] = [
  { href: '/student', label: 'Рейтинг', icon: <BarChart3 className="h-4 w-4" /> },
  { href: '/student/schedule', label: 'Расписание', icon: <Calendar className="h-4 w-4" /> },
  { href: '/student/journal', label: 'Полный журнал', icon: <ClipboardList className="h-4 w-4" /> },
];

const teacherNav: NavItem[] = [
  { href: '/teacher', label: 'Мои группы', icon: <Users className="h-4 w-4" /> },
  { href: '/teacher/schedule', label: 'Расписание', icon: <Calendar className="h-4 w-4" /> },
  { href: '/teacher/journal', label: 'Журнал', icon: <ClipboardList className="h-4 w-4" /> },
];

export function Sidebar({ role }: { role: 'student' | 'teacher' }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const nav = role === 'student' ? studentNav : teacherNav;

  return (
    <aside className="flex h-full w-56 flex-col border-r border-zinc-200 bg-white">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-zinc-200 px-5 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600">
          <BookOpen className="h-5 w-5 text-white" />
        </div>
        <div>
          <span className="block text-sm font-semibold text-zinc-900">Электронный журнал</span>
          <span className="block text-xs text-zinc-500">{role === 'teacher' ? 'Преподаватель' : 'Студент'}</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-3">
        {nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-200',
              pathname.startsWith(item.href)
                ? 'bg-blue-100 text-blue-700'
                : 'text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900',
            )}
          >
            {item.icon}
            {item.label}
          </Link>
        ))}
      </nav>

      {/* User Section */}
      <div className="border-t border-zinc-200 p-3 space-y-3">
        <div className="flex items-center gap-3 rounded-lg px-3 py-2 bg-zinc-50">
          <Avatar className="h-8 w-8 flex-shrink-0">
            <AvatarFallback className="bg-blue-600 text-white text-xs font-bold">
              {user?.name?.slice(0, 2).toUpperCase() ?? <User className="h-3 w-3" />}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-zinc-900">{user?.name}</p>
            <p className="truncate text-xs text-zinc-500">{role === 'teacher' ? 'Преподаватель' : 'Студент'}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 transition-colors duration-200"
        >
          <LogOut className="h-4 w-4" />
          Выйти
        </button>
      </div>
    </aside>
  );
}
