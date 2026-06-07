'use client';

import { useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';
import type { JournalData, JournalLesson } from '@/types';
import { formatDate, cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { exportJournalCsv } from '@/lib/export';

export default function StudentJournalPage() {
  const [data, setData] = useState<JournalData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<JournalData>('/journal/me')
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  // Build a subject × date grid from the flat lesson list.
  const grid = useMemo(() => {
    if (!data) return null;
    const lessons = data.lessons as (JournalLesson & { subjectId?: number; subjectName?: string })[];
    const subjects = new Map<number, string>();
    const dates = new Set<string>();
    for (const l of lessons) {
      if (l.subjectId != null) subjects.set(l.subjectId, l.subjectName ?? '—');
      dates.add(l.date);
    }
    const sortedDates = [...dates].sort();
    const lessonAt = (subjectId: number, date: string) =>
      lessons.find((l) => l.subjectId === subjectId && l.date === date);
    return {
      subjects: [...subjects.entries()].map(([id, name]) => ({ id, name })),
      dates: sortedDates,
      lessonAt,
    };
  }, [data]);

  if (loading) return <div className="h-full overflow-y-auto p-6 text-zinc-400">Загрузка...</div>;
  if (!data || !grid) return <div className="h-full overflow-y-auto p-6 text-red-500">Не удалось загрузить журнал</div>;

  const { cells } = data;
  const graded = cells.filter((c) => c.grade !== null);
  const avgGrade =
    graded.length > 0 ? (graded.reduce((s, c) => s + (c.grade ?? 0), 0) / graded.length).toFixed(1) : '—';
  const absences = cells.filter((c) => c.attendance === 'absent').length;
  const lates = cells.filter((c) => c.attendance === 'late').length;

  function cellFor(lessonId: number) {
    return cells.find((c) => c.lessonId === lessonId);
  }

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-zinc-900">Мой журнал</h1>
        <div className="flex items-center gap-4 text-sm">
          <div className="rounded-lg border bg-white px-3 py-2 text-center shadow-sm">
            <div className="font-semibold text-zinc-900">{avgGrade}</div>
            <div className="text-xs text-zinc-500">Средний балл</div>
          </div>
          <div className="rounded-lg border bg-white px-3 py-2 text-center shadow-sm">
            <div className="font-semibold text-red-600">{absences}</div>
            <div className="text-xs text-zinc-500">Пропуски</div>
          </div>
          <div className="rounded-lg border bg-white px-3 py-2 text-center shadow-sm">
            <div className="font-semibold text-yellow-600">{lates}</div>
            <div className="text-xs text-zinc-500">Опоздания</div>
          </div>
          <Button variant="outline" size="sm" className="gap-1.5" onClick={() => exportJournalCsv(data)}>
            <Download className="h-3.5 w-3.5" /> CSV
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
        <table className="min-w-full border-collapse text-sm">
          <thead>
            <tr className="border-b bg-zinc-50">
              <th className="sticky left-0 z-10 bg-zinc-50 px-4 py-3 text-left font-semibold text-zinc-700 whitespace-nowrap border-r min-w-[180px]">
                Предмет
              </th>
              {grid.dates.map((d) => (
                <th key={d} className="px-2 py-3 text-center font-medium text-zinc-500 whitespace-nowrap min-w-[52px]">
                  {formatDate(d).slice(0, 5)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grid.subjects.length === 0 ? (
              <tr>
                <td colSpan={grid.dates.length + 1} className="px-4 py-6 text-center text-zinc-400">
                  Нет данных
                </td>
              </tr>
            ) : (
              grid.subjects.map((subject) => (
                <tr key={subject.id} className="border-b last:border-b-0 hover:bg-zinc-50/60">
                  <td className="sticky left-0 z-10 bg-white px-4 py-2.5 font-medium text-zinc-800 whitespace-nowrap border-r">
                    {subject.name}
                  </td>
                  {grid.dates.map((date) => {
                    const lesson = grid.lessonAt(subject.id, date);
                    const cell = lesson ? cellFor(lesson.id) : undefined;
                    return (
                      <td key={date} className="px-2 py-2.5 text-center">
                        {!lesson ? (
                          <span className="text-zinc-200">·</span>
                        ) : cell?.attendance === 'absent' && !cell.grade ? (
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-red-100 text-xs font-bold text-red-600">
                            Н
                          </span>
                        ) : cell?.attendance === 'late' && !cell.grade ? (
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-yellow-100 text-xs font-bold text-yellow-600">
                            О
                          </span>
                        ) : cell?.grade ? (
                          <span
                            className={cn(
                              'inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold',
                              cell.grade >= 4
                                ? 'bg-green-100 text-green-700'
                                : cell.grade === 3
                                  ? 'bg-yellow-100 text-yellow-700'
                                  : 'bg-red-100 text-red-700',
                            )}
                          >
                            {cell.grade}
                          </span>
                        ) : (
                          <span className="text-zinc-300">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
