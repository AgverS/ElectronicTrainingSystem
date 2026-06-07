'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import type { SubjectWork, Submission } from '@/types';
import { formatDate, cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Link from 'next/link';
import { ChevronRight, FlaskConical, FileText, Mic, PenLine } from 'lucide-react';

interface SubjectDetail {
  id: number;
  name: string;
  teacherName: string;
  works: SubjectWork[];
  submissions: Submission[];
}

const workTypeIcons = {
  lab: <FlaskConical className="h-4 w-4" />,
  practice: <PenLine className="h-4 w-4" />,
  test: <FileText className="h-4 w-4" />,
  oral: <Mic className="h-4 w-4" />,
};

const workTypeLabels = {
  lab: 'Лабораторные',
  practice: 'Практические',
  test: 'Контрольные',
  oral: 'Опросы',
};

export default function StudentSubjectPage() {
  const { id } = useParams<{ id: string }>();
  const [subject, setSubject] = useState<SubjectDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<SubjectDetail>(`/subjects/${id}/student`)
      .then(setSubject)
      .catch(() => setSubject(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="h-full overflow-y-auto p-6 text-zinc-400">Загрузка...</div>;
  if (!subject) return <div className="h-full overflow-y-auto p-6 text-red-500">Предмет не найден</div>;

  const types = ['lab', 'practice', 'test', 'oral'] as const;

  return (
    <div className="h-full overflow-y-auto p-6">
    <div className="max-w-4xl space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-zinc-500 mb-1">
          <Link href="/student/journal" className="hover:text-zinc-700">
            Журнал
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span>{subject.name}</span>
        </div>
        <h1 className="text-2xl font-bold text-zinc-900">{subject.name}</h1>
        <p className="text-zinc-500">{subject.teacherName}</p>
      </div>

      <Tabs defaultValue="lab">
        <TabsList>
          {types.map((t) => (
            <TabsTrigger key={t} value={t} className="flex items-center gap-1.5">
              {workTypeIcons[t]}
              {workTypeLabels[t]}
            </TabsTrigger>
          ))}
        </TabsList>

        {types.map((type) => {
          const works = subject.works.filter((w) => w.type === type);
          return (
            <TabsContent key={type} value={type} className="space-y-3 mt-4">
              {works.length === 0 ? (
                <p className="text-sm text-zinc-400">Нет работ</p>
              ) : (
                works.map((work) => {
                  const submission = subject.submissions.find((s) => s.workId === work.id);
                  return (
                    <Link
                      key={work.id}
                      href={`/student/labs/${work.id}`}
                      className="block rounded-xl border bg-white p-4 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-semibold text-zinc-900">{work.title}</h3>
                          {work.deadline && (
                            <p className="mt-0.5 text-sm text-zinc-500">
                              Дедлайн: {formatDate(work.deadline)}
                            </p>
                          )}
                          {work.isTeamWork && (
                            <Badge variant="outline" className="mt-1 text-xs">
                              Командная работа
                            </Badge>
                          )}
                        </div>
                        <div className="text-right">
                          {submission?.grade ? (
                            <span
                              className={cn(
                                'inline-flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold',
                                submission.grade >= 4
                                  ? 'bg-green-100 text-green-700'
                                  : submission.grade === 3
                                    ? 'bg-yellow-100 text-yellow-700'
                                    : 'bg-red-100 text-red-700',
                              )}
                            >
                              {submission.grade}
                            </span>
                          ) : submission ? (
                            <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">
                              Сдано
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-zinc-400">
                              Не сдано
                            </Badge>
                          )}
                        </div>
                      </div>
                      {submission?.comment && (
                        <p className="mt-2 text-sm text-zinc-600 border-t pt-2">
                          <span className="font-medium">Комментарий: </span>
                          {submission.comment}
                        </p>
                      )}
                    </Link>
                  );
                })
              )}
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
    </div>
  );
}
