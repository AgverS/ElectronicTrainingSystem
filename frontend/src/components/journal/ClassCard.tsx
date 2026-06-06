'use client';

import Link from 'next/link';
import { ChevronRight, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ClassCardProps {
  id: string; // "subjectId-groupId"
  subjectName: string;
  groupName: string;
  studentCount: number;
  lastUpdated?: string;
}

export function ClassCard({
  id,
  subjectName,
  groupName,
  studentCount,
  lastUpdated,
}: ClassCardProps) {
  return (
    <Link href={`/teacher/journal?subject=${id.split('-')[0]}&group=${id.split('-')[1]}`}>
      <div className="group cursor-pointer rounded-xl border-2 border-zinc-200 bg-white p-5 transition-all duration-300 hover:border-blue-300 hover:bg-blue-50 hover:shadow-lg">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-zinc-900 truncate text-lg">{subjectName}</h3>
            <p className="text-sm text-zinc-500 truncate mt-1">{groupName}</p>
          </div>
          <ChevronRight className="h-5 w-5 text-zinc-400 group-hover:text-blue-600 transition-colors mt-0.5 flex-shrink-0" />
        </div>

        {/* Stats */}
        <div className="flex items-center gap-2 text-sm text-zinc-600">
          <Users className="h-4 w-4" />
          <span>{studentCount} студентов</span>
        </div>

        {/* Last Updated */}
        {lastUpdated && (
          <div className="text-xs text-zinc-400 mt-3">
            Обновлено: {lastUpdated}
          </div>
        )}
      </div>
    </Link>
  );
}
