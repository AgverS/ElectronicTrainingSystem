'use client';

import { useEffect, useState } from 'react';
import { SubjectCard } from '@/components/journal/SubjectCard';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Calendar, FlaskConical } from 'lucide-react';

interface SubjectOverview {
  id: number;
  name: string;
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
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const response = await fetch('/api/journal/me');
      if (!response.ok) throw new Error('Failed to fetch');

      const journalData = await response.json();

      // Group lessons by subject (for now using lesson id as subject)
      const subjectMap = new Map<number, SubjectOverview>();

      journalData.cells.forEach((cell: any) => {
        const lesson = journalData.lessons.find((l: any) => l.id === cell.lessonId);
        if (!lesson) return;

        // Use lesson.id as subject ID (since we don't have subject mapping)
        const subjectId = lesson.id;

        if (!subjectMap.has(subjectId)) {
          subjectMap.set(subjectId, {
            id: subjectId,
            name: lesson.topic || `Предмет ${subjectId}`,
            averageGrade: '—',
            recentGrades: [],
            absences: 0,
            lates: 0,
          });
        }

        const subject = subjectMap.get(subjectId)!;
        if (cell.grade !== null) {
          subject.recentGrades.push(cell.grade);
        }
        if (cell.attendance === 'absent') {
          subject.absences++;
        } else if (cell.attendance === 'late') {
          subject.lates++;
        }
      });

      // Calculate averages
      subjectMap.forEach((subject) => {
        if (subject.recentGrades.length > 0) {
          const avg = subject.recentGrades.reduce((a, b) => a + b, 0) / subject.recentGrades.length;
          subject.averageGrade = avg.toFixed(1);
        }
      });

      setSubjects(Array.from(subjectMap.values()));
      setError(null);
    } catch (err) {
      console.error('Failed to load subjects:', err);
      setError('Не удалось загрузить данные');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-zinc-900">Мой рейтинг</h1>
        <div className="grid gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-40 rounded-xl bg-zinc-100 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-zinc-900 mb-2">Мой рейтинг</h1>
        <p className="text-zinc-600">Успеваемость по всем предметам</p>
      </div>

      {/* Quick Links */}
      <div className="flex gap-3 flex-wrap">
        <Link href="/student/schedule">
          <Button variant="outline" size="sm" className="gap-2">
            <Calendar className="h-4 w-4" />
            Расписание
          </Button>
        </Link>
        <Link href="/student/journal">
          <Button variant="outline" size="sm" className="gap-2">
            <FlaskConical className="h-4 w-4" />
            Полный журнал
          </Button>
        </Link>
      </div>

      {/* Error State */}
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700 text-sm">{error}</div>
      )}

      {/* Subject Cards Grid */}
      {subjects.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject) => (
            <SubjectCard
              key={subject.id}
              id={subject.id}
              name={subject.name}
              averageGrade={subject.avgGrade}
              recentGrades={subject.recentGrades}
              absences={subject.absences}
              lates={subject.lates}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-8 text-center">
          <p className="text-zinc-600">Нет данных для отображения</p>
        </div>
      )}
    </div>
  );
}
