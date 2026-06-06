'use client';

import { useEffect, useState } from 'react';
import { ClassCard } from '@/components/journal/ClassCard';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Calendar, Plus } from 'lucide-react';

interface TeacherClass {
  id: string;
  subjectId: number;
  groupId: number;
  subjectName: string;
  groupName: string;
  studentCount: number;
}

export default function TeacherDashboard() {
  const [classes, setClasses] = useState<TeacherClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const response = await fetch('/api/journal/teacher/subjects');
      if (!response.ok) throw new Error('Failed to fetch');
      const subjects = await response.json();

      // Map subjects to classes
      const classList = subjects.map((s: any) => ({
        id: `${s.subjectId}-${s.groupId}`,
        subjectId: s.subjectId,
        groupId: s.groupId,
        subjectName: s.subjectName,
        groupName: s.groupName,
        studentCount: 25, // Default for now
      }));

      setClasses(classList);
      setError(null);
    } catch (err) {
      console.error('Failed to load classes:', err);
      // Show fallback if backend isn't ready yet
      setClasses([
        {
          id: '1-1',
          subjectId: 1,
          groupId: 1,
          subjectName: 'Математика',
          groupName: 'ПИ-22',
          studentCount: 25,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-zinc-900">Мои группы</h1>
        <div className="grid gap-4 md:grid-cols-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-32 rounded-xl bg-zinc-100 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-zinc-900 mb-2">Мои группы и предметы</h1>
        <p className="text-zinc-600">Управление учебным процессом</p>
      </div>

      {/* Quick Links */}
      <div className="flex gap-3 flex-wrap">
        <Link href="/teacher/schedule">
          <Button variant="outline" size="sm" className="gap-2">
            <Calendar className="h-4 w-4" />
            Расписание
          </Button>
        </Link>
      </div>

      {/* Error State */}
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700 text-sm">{error}</div>
      )}

      {/* Classes Grid */}
      {classes.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {classes.map((cls) => (
            <ClassCard
              key={cls.id}
              id={cls.id}
              subjectName={cls.subjectName}
              groupName={cls.groupName}
              studentCount={cls.studentCount}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-8 text-center">
          <p className="text-zinc-600">Нет групп для отображения</p>
        </div>
      )}
    </div>
  );
}
