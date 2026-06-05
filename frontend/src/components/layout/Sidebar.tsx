'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { BookOpen, Calendar, ClipboardList, FlaskConical, LogOut, User } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

const studentNav: NavItem[] = [
  { href: '/student/schedule', label: 'Расписание', icon: <Calendar className="h-4 w-4" /> },
  { href: '/student/journal', label: 'Журнал', icon: <ClipboardList className="h-4 w-4" /> },
];

const teacherNav: NavItem[] = [
  { href: '/teacher/schedule', label: 'Расписание', icon: <Calendar className="h-4 w-4" /> },
  { href: '/teacher/journal', label: 'Журнал', icon: <ClipboardList className="h-4 w-4" /> },
];

export function Sidebar({ role }: { role: 'student' | 'teacher' }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const nav = role === 'student' ? studentNav : teacherNav;

  return (
    <aside className="flex h-full w-56 flex-col border-r bg-white">
      <div className="flex items-center gap-2 border-b px-4 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
          <BookOpen className="h-4 w-4 text-white" />
        </div>
        <span className="text-sm font-semibold">Эл. журнал</span>
      </div>

      <nav className="flex-1 space-y-1 p-2">
        {nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              pathname.startsWith(item.href)
                ? 'bg-blue-50 text-blue-700'
                : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900',
            )}
          >
            {item.icon}
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="border-t p-3">
        <div className="mb-2 flex items-center gap-3 px-1">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-blue-100 text-blue-700 text-xs">
              {user?.name?.slice(0, 2).toUpperCase() ?? <User className="h-3 w-3" />}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-zinc-900">{user?.name}</p>
            <p className="truncate text-xs text-zinc-500">
              {role === 'teacher' ? 'Преподаватель' : 'Студент'}
            </p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Выйти
        </button>
      </div>
    </aside>
  );
}
