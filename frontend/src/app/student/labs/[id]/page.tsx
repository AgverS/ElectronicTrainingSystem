'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import type { SubjectWork, Submission, Classmate } from '@/types';
import { formatDate, cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Upload, Download, Users, CalendarClock, ChevronRight, FileText, X, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

interface LabDetail extends SubjectWork {
  subjectName: string;
  submission?: Submission;
}

export default function StudentLabPage() {
  const { id } = useParams<{ id: string }>();
  const [lab, setLab] = useState<LabDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [classmates, setClassmates] = useState<Classmate[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<Classmate[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api
      .get<LabDetail>(`/works/${id}/student`)
      .then((data) => {
        setLab(data);
        if (data.submission?.teammates) setSelectedTeam(data.submission.teammates);
      })
      .catch(() => setLab(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (lab?.isTeamWork && classmates.length === 0) {
      api.get<Classmate[]>('/users/classmates').then(setClassmates).catch(() => {});
    }
  }, [lab?.isTeamWork]);

  function toggleTeammate(c: Classmate) {
    setSelectedTeam((prev) => {
      if (prev.some((t) => t.id === c.id)) return prev.filter((t) => t.id !== c.id);
      if (prev.length >= (lab?.maxTeamSize ?? 2) - 1) return prev;
      return [...prev, c];
    });
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !lab) return;
    const form = new FormData();
    form.append('file', file);
    if (lab.isTeamWork) form.append('teammates', JSON.stringify(selectedTeam));
    setUploading(true);
    try {
      const updated = await api.upload<LabDetail>(`/works/${id}/submit`, form);
      setLab(updated);
      if (updated.submission?.teammates) setSelectedTeam(updated.submission.teammates);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Ошибка загрузки');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  if (loading) return <div className="h-full overflow-y-auto p-6 text-zinc-400">Загрузка...</div>;
  if (!lab) return <div className="h-full overflow-y-auto p-6 text-red-500">Работа не найдена</div>;

  const { submission } = lab;
  const isOverdue = lab.deadline && !submission?.submittedAt && lab.deadline < new Date().toISOString().slice(0, 10);

  return (
    <div className="h-full overflow-y-auto p-6">
    <div className="max-w-2xl space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-zinc-500 mb-1">
          <Link href="/student/journal" className="hover:text-zinc-700">Журнал</Link>
          <ChevronRight className="h-3 w-3" />
          <Link href={`/student/subjects/${lab.subjectId}`} className="hover:text-zinc-700">
            {lab.subjectName}
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span>{lab.title}</span>
        </div>
        <h1 className="text-2xl font-bold text-zinc-900">{lab.title}</h1>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {lab.deadline && (
          <div className={cn('flex items-center gap-2 rounded-lg border bg-white p-3', isOverdue && 'border-red-200 bg-red-50')}>
            <CalendarClock className={cn('h-4 w-4', isOverdue ? 'text-red-500' : 'text-zinc-400')} />
            <div>
              <p className="text-xs text-zinc-500">Дедлайн{isOverdue ? ' (просрочен)' : ''}</p>
              <p className="text-sm font-medium">{formatDate(lab.deadline)}</p>
            </div>
          </div>
        )}
        {lab.isTeamWork && (
          <div className="flex items-center gap-2 rounded-lg border bg-white p-3">
            <Users className="h-4 w-4 text-zinc-400" />
            <div>
              <p className="text-xs text-zinc-500">Команда</p>
              <p className="text-sm font-medium">до {lab.maxTeamSize} чел.</p>
            </div>
          </div>
        )}
      </div>

      {lab.description && (
        <div className="rounded-xl border bg-white p-4">
          <h2 className="mb-2 font-semibold text-zinc-800">Описание задания</h2>
          <p className="text-sm text-zinc-600 whitespace-pre-wrap">{lab.description}</p>
        </div>
      )}

      {lab.materials && lab.materials.length > 0 && (
        <div className="rounded-xl border bg-white p-4">
          <h2 className="mb-3 font-semibold text-zinc-800">Теоретические материалы и ТЗ</h2>
          <div className="space-y-2">
            {lab.materials.map((m) => (
              <a
                key={m.id}
                href={m.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800"
              >
                <FileText className="h-4 w-4" />
                {m.name || m.url}
              </a>
            ))}
          </div>
        </div>
      )}

      {lab.isTeamWork && (
        <div className="rounded-xl border bg-white p-4">
          <h2 className="mb-1 font-semibold text-zinc-800">Напарники</h2>
          <p className="mb-3 text-xs text-zinc-500">
            Выберите до {(lab.maxTeamSize ?? 2) - 1} напарников из вашей группы (необязательно).
          </p>
          {selectedTeam.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {selectedTeam.map((t) => (
                <Badge key={t.id} variant="outline" className="gap-1">
                  {t.name}
                  <button onClick={() => toggleTeammate(t)} className="hover:text-red-600">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
          <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto">
            {classmates.map((c) => {
              const active = selectedTeam.some((t) => t.id === c.id);
              return (
                <button
                  key={c.id}
                  onClick={() => toggleTeammate(c)}
                  className={cn(
                    'rounded-full border px-2.5 py-1 text-xs transition-colors',
                    active
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-zinc-300 bg-white text-zinc-600 hover:bg-zinc-50',
                  )}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="rounded-xl border bg-white p-4 space-y-4">
        <h2 className="font-semibold text-zinc-800">Сдача работы</h2>

        {submission?.grade && (
          <div className="flex items-center gap-3">
            <span
              className={cn(
                'inline-flex h-10 w-10 items-center justify-center rounded-full text-lg font-bold',
                submission.grade >= 4
                  ? 'bg-green-100 text-green-700'
                  : submission.grade === 3
                    ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-red-100 text-red-700',
              )}
            >
              {submission.grade}
            </span>
            <span className="text-sm text-zinc-500">Оценка</span>
          </div>
        )}

        {submission?.comment && (
          <div className="rounded-lg bg-zinc-50 p-3">
            <p className="text-xs font-medium text-zinc-500 mb-1">Комментарий преподавателя</p>
            <p className="text-sm text-zinc-700">{submission.comment}</p>
          </div>
        )}

        {submission?.fileUrl && (
          <div className="flex items-center gap-2 flex-wrap">
            <a
              href={submission.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800"
            >
              <Download className="h-4 w-4" />
              {submission.fileName ?? 'Загруженный файл'}
            </a>
            {submission.submittedAt && (
              <span className="text-zinc-400 text-sm">{formatDate(submission.submittedAt)}</span>
            )}
            {submission.isLate && (
              <span className="inline-flex items-center gap-1 text-xs text-amber-600">
                <AlertTriangle className="h-3 w-3" /> сдано после дедлайна
              </span>
            )}
          </div>
        )}

        <div>
          <input ref={fileRef} type="file" className="hidden" onChange={handleUpload} />
          <Button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            variant={submission?.fileUrl ? 'outline' : 'default'}
            className="gap-2"
          >
            <Upload className="h-4 w-4" />
            {uploading
              ? 'Загрузка...'
              : submission?.fileUrl
                ? 'Обновить решение'
                : 'Прикрепить решение'}
          </Button>
        </div>
      </div>
    </div>
    </div>
  );
}
