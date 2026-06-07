'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { ScheduleCard } from '@/components/schedule/ScheduleCard';
import type { ScheduleLesson } from '@/types';
import { formatDate } from '@/lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

function getWeekRange(date: Date) {
  const d = new Date(date);
  const day = d.getDay() || 7;
  d.setDate(d.getDate() - day + 1);
  const start = new Date(d);
  d.setDate(d.getDate() + 6);
  return { start, end: new Date(d) };
}

const DAY_NAMES = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];

export default function TeacherSchedulePage() {
  const [lessons, setLessons] = useState<ScheduleLesson[]>([]);
  const [weekOffset, setWeekOffset] = useState(0);
  const [loading, setLoading] = useState(true);

  const baseDate = new Date();
  baseDate.setDate(baseDate.getDate() + weekOffset * 7);
  const { start, end } = getWeekRange(baseDate);

  useEffect(() => {
    setLoading(true);
    api
      .get<ScheduleLesson[]>(
        `/schedule?from=${start.toISOString().slice(0, 10)}&to=${end.toISOString().slice(0, 10)}`,
      )
      .then(setLessons)
      .catch(() => setLessons([]))
      .finally(() => setLoading(false));
  }, [weekOffset]);

  const grouped = DAY_NAMES.map((name, i) => {
    const date = new Date(start);
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().slice(0, 10);
    return {
      name,
      dateStr,
      lessons: lessons.filter((l) => l.date === dateStr),
    };
  });

  return (
    <div className="h-full overflow-y-auto p-6">
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-zinc-900">Расписание</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => setWeekOffset((p) => p - 1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium text-zinc-700 min-w-[160px] text-center">
            {formatDate(start.toISOString())} — {formatDate(end.toISOString())}
          </span>
          <Button variant="outline" size="icon" onClick={() => setWeekOffset((p) => p + 1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          {weekOffset !== 0 && (
            <Button variant="ghost" size="sm" onClick={() => setWeekOffset(0)}>
              Сегодня
            </Button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-zinc-400">Загрузка...</div>
      ) : (
        <div className="space-y-6">
          {grouped.map(({ name, dateStr, lessons: dayLessons }) => (
            <div key={dateStr}>
              <div className="mb-2 flex items-baseline gap-2">
                <h2 className="font-semibold text-zinc-800">{name}</h2>
                <span className="text-sm text-zinc-400">{formatDate(dateStr)}</span>
              </div>
              {dayLessons.length === 0 ? (
                <p className="text-sm text-zinc-400 pl-1">Нет занятий</p>
              ) : (
                <div className="space-y-2">
                  {dayLessons.map((l) => (
                    <ScheduleCard key={l.id} lesson={l} />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
    </div>
  );
}
