'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import type { ScheduleLesson } from '@/types';
import { ScheduleCard } from '@/components/schedule/ScheduleCard';
import { CalendarDays, ChevronRight } from 'lucide-react';

/** Today's lessons for the logged-in user (student group or teacher subjects). */
export function TodaySchedule({ scheduleHref }: { scheduleHref: string }) {
  const [lessons, setLessons] = useState<ScheduleLesson[]>([]);
  const [loading, setLoading] = useState(true);
  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    api
      .get<ScheduleLesson[]>(`/schedule?from=${today}&to=${today}`)
      .then(setLessons)
      .catch(() => setLessons([]))
      .finally(() => setLoading(false));
  }, [today]);

  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-semibold text-zinc-800">
          <CalendarDays className="h-4 w-4 text-blue-600" />
          Расписание на сегодня
        </h2>
        <Link
          href={scheduleHref}
          className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800"
        >
          Вся неделя
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      {loading ? (
        <p className="text-sm text-zinc-400">Загрузка...</p>
      ) : lessons.length === 0 ? (
        <p className="text-sm text-zinc-400">На сегодня занятий нет</p>
      ) : (
        <div className="space-y-2">
          {lessons.map((l) => (
            <ScheduleCard key={l.id} lesson={l} />
          ))}
        </div>
      )}
    </div>
  );
}
