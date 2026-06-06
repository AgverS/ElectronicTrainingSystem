'use client';

import Link from 'next/link';
import { ChevronRight, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SubjectCardProps {
  id: number;
  name: string;
  averageGrade: number | string;
  recentGrades: (number | null)[];
  absences: number;
  lates: number;
}

export function SubjectCard({
  id,
  name,
  averageGrade,
  recentGrades,
  absences,
  lates,
}: SubjectCardProps) {
  const hasProblems = (typeof averageGrade === 'number' && averageGrade < 3) || absences > 3;

  return (
    <Link href={`/student/subjects/${id}`}>
      <div className={cn(
        'group cursor-pointer rounded-xl border-2 p-5 transition-all duration-300 hover:shadow-lg',
        hasProblems
          ? 'border-orange-200 bg-orange-50 hover:border-orange-300'
          : 'border-zinc-200 bg-white hover:border-blue-300 hover:bg-blue-50'
      )}>
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-zinc-900 truncate text-lg">{name}</h3>
            {hasProblems && (
              <div className="flex items-center gap-1 mt-1 text-orange-700 text-xs">
                <AlertCircle className="h-3 w-3" />
                Требует внимания
              </div>
            )}
          </div>
          <ChevronRight className="h-5 w-5 text-zinc-400 group-hover:text-blue-600 transition-colors mt-0.5 flex-shrink-0" />
        </div>

        {/* Grade */}
        <div className="mb-4">
          <div className="text-3xl font-bold text-blue-600">{averageGrade}</div>
          <div className="text-xs text-zinc-500">Средняя оценка</div>
        </div>

        {/* Recent Grades */}
        {recentGrades.length > 0 && (
          <div className="mb-4">
            <div className="text-xs text-zinc-500 mb-2">Последние оценки</div>
            <div className="flex gap-2">
              {recentGrades.slice(0, 5).map((grade, i) => (
                <div
                  key={i}
                  className={cn(
                    'h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold',
                    grade === null
                      ? 'bg-zinc-100 text-zinc-400'
                      : grade >= 4
                        ? 'bg-green-100 text-green-700'
                        : grade === 3
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-red-100 text-red-700',
                  )}
                >
                  {grade || '—'}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="flex gap-3 text-sm">
          {absences > 0 && (
            <div className="flex items-center gap-1 text-red-600">
              <span className="inline-block h-2 w-2 rounded-full bg-red-600" />
              {absences} пропусков
            </div>
          )}
          {lates > 0 && (
            <div className="flex items-center gap-1 text-yellow-600">
              <span className="inline-block h-2 w-2 rounded-full bg-yellow-600" />
              {lates} опозданий
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
