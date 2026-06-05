import { cn, formatTime } from '@/lib/utils';
import type { ScheduleLesson } from '@/types';
import { Badge } from '@/components/ui/badge';
import { MapPin, Clock } from 'lucide-react';

const typeLabels: Record<ScheduleLesson['type'], string> = {
  lecture: 'Лекция',
  lab: 'Лабораторная',
  practice: 'Практика',
  test: 'Контрольная',
};

const typeColors: Record<ScheduleLesson['type'], string> = {
  lecture: 'bg-blue-100 text-blue-700',
  lab: 'bg-purple-100 text-purple-700',
  practice: 'bg-green-100 text-green-700',
  test: 'bg-red-100 text-red-700',
};

export function ScheduleCard({ lesson }: { lesson: ScheduleLesson }) {
  return (
    <div className="flex gap-3 rounded-xl border bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex w-16 flex-col items-center justify-center rounded-lg bg-zinc-50 py-2 text-center">
        <span className="text-xs font-medium text-zinc-500">{formatTime(lesson.startTime)}</span>
        <span className="text-xs text-zinc-400">—</span>
        <span className="text-xs font-medium text-zinc-500">{formatTime(lesson.endTime)}</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-zinc-900 leading-tight">{lesson.subjectName}</h3>
          <span
            className={cn(
              'shrink-0 rounded-full px-2 py-0.5 text-xs font-medium',
              typeColors[lesson.type],
            )}
          >
            {typeLabels[lesson.type]}
          </span>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-zinc-500">
          {lesson.teacherName && (
            <span>{lesson.teacherName}</span>
          )}
          {lesson.groupName && (
            <Badge variant="outline" className="text-xs py-0">
              {lesson.groupName}
            </Badge>
          )}
          {lesson.room && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {lesson.room}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
