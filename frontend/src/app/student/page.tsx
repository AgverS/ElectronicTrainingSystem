'use client';

import { useEffect, useState } from 'react';
import { SubjectCard } from '@/components/journal/SubjectCard';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Calendar, ClipboardList, BarChart3 } from 'lucide-react';
import { api } from '@/lib/api';
import { BarChart } from '@/components/charts/BarChart';
import { TodaySchedule } from '@/components/schedule/TodaySchedule';

interface SubjectOverview {
  id: number;
  name: string;
  teacherName?: string;
  averageGrade: number | string;
  recentGrades: (number | null)[];
  absences: number;
  lates: number;
}

export default function StudentDashboard() {
  const [subjects, setSubjects] = useState<SubjectOverview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<SubjectOverview[]>('/subjects/overview')
      .then((data) => {
        setSubjects(data);
        setError(null);
      })
      .catch(() => setError('Не удалось загрузить данные'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="h-full overflow-y-auto p-6 space-y-4">
        <h1 className="text-2xl font-bold text-zinc-900">Моя успеваемость</h1>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-40 rounded-xl bg-zinc-100 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-zinc-900 mb-1">Моя успеваемость</h1>
        <p className="text-zinc-500 text-sm">Оценки и посещаемость по предметам</p>
      </div>

      <div className="flex gap-3 flex-wrap">
        <Link href="/student/schedule">
          <Button variant="outline" size="sm" className="gap-2">
            <Calendar className="h-4 w-4" />
            Расписание
          </Button>
        </Link>
        <Link href="/student/journal">
          <Button variant="outline" size="sm" className="gap-2">
            <ClipboardList className="h-4 w-4" />
            Полный журнал
          </Button>
        </Link>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700 text-sm">{error}</div>
      )}

      <TodaySchedule scheduleHref="/student/schedule" />

      {(() => {
        const chartBars = subjects
          .filter((s) => typeof s.averageGrade === 'number' || !isNaN(Number(s.averageGrade)))
          .map((s) => ({ label: s.name, value: Number(s.averageGrade) }))
          .filter((b) => b.value > 0);
        return chartBars.length > 0 ? (
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 font-semibold text-zinc-800">
              <BarChart3 className="h-4 w-4 text-blue-600" />
              Средний балл по предметам
            </h2>
            <BarChart bars={chartBars} max={5} />
          </div>
        ) : null;
      })()}

      {subjects.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject) => (
            <SubjectCard
              key={subject.id}
              id={subject.id}
              name={subject.name}
              averageGrade={subject.averageGrade}
              recentGrades={subject.recentGrades}
              absences={subject.absences}
              lates={subject.lates}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-8 text-center">
          <p className="text-zinc-500">Данные появятся после первых занятий</p>
        </div>
      )}
    </div>
  );
}
