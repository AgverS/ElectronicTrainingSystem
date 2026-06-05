'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { JournalData } from '@/types';
import { formatDate, cn } from '@/lib/utils';
import Link from 'next/link';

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

  if (loading) return <div className="text-zinc-400">Загрузка...</div>;
  if (!data) return <div className="text-red-500">Не удалось загрузить журнал</div>;

  const { lessons, cells } = data;

  function getCell(lessonId: number) {
    return cells.find((c) => c.lessonId === lessonId);
  }

  const avgGrade =
    cells.filter((c) => c.grade !== null).length > 0
      ? (
          cells.reduce((s, c) => s + (c.grade ?? 0), 0) /
          cells.filter((c) => c.grade !== null).length
        ).toFixed(1)
      : '—';

  const absences = cells.filter((c) => c.attendance === 'absent').length;
  const lates = cells.filter((c) => c.attendance === 'late').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-zinc-900">Мой журнал</h1>
        <div className="flex gap-4 text-sm">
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
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b bg-zinc-50">
              <th className="sticky left-0 bg-zinc-50 px-4 py-3 text-left font-semibold text-zinc-700 whitespace-nowrap">
                Предмет
              </th>
              {lessons.map((l) => (
                <th
                  key={l.id}
                  className="px-2 py-3 text-center font-medium text-zinc-500 whitespace-nowrap min-w-[56px]"
                >
                  <div>{formatDate(l.date).slice(0, 5)}</div>
                  <div className="text-[10px] text-zinc-400">{l.type.slice(0, 3)}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="sticky left-0 bg-white px-4 py-3 font-medium text-zinc-800 whitespace-nowrap border-r">
                Все предметы
              </td>
              {lessons.map((l) => {
                const cell = getCell(l.id);
                return (
                  <td key={l.id} className="px-2 py-3 text-center">
                    {cell?.attendance === 'absent' && (
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-red-100 text-xs font-bold text-red-600">
                        Н
                      </span>
                    )}
                    {cell?.attendance === 'late' && !cell.grade && (
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-yellow-100 text-xs font-bold text-yellow-600">
                        О
                      </span>
                    )}
                    {cell?.grade && (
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
                    )}
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
