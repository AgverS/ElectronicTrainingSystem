'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import type { SubjectWork, Submission } from '@/types';
import { formatDate, cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Upload, Download, Users, CalendarClock, ChevronRight } from 'lucide-react';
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
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api
      .get<LabDetail>(`/works/${id}/student`)
      .then(setLab)
      .catch(() => setLab(null))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !lab) return;
    const form = new FormData();
    form.append('file', file);
    form.append('workId', id);
    setUploading(true);
    try {
      const updated = await api.upload<LabDetail>(`/works/${id}/submit`, form);
      setLab(updated);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Ошибка загрузки');
    } finally {
      setUploading(false);
    }
  }

  if (loading) return <div className="text-zinc-400">Загрузка...</div>;
  if (!lab) return <div className="text-red-500">Работа не найдена</div>;

  const { submission } = lab;

  return (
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
          <div className="flex items-center gap-2 rounded-lg border bg-white p-3">
            <CalendarClock className="h-4 w-4 text-zinc-400" />
            <div>
              <p className="text-xs text-zinc-500">Дедлайн</p>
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
          <h2 className="mb-2 font-semibold text-zinc-800">Описание</h2>
          <p className="text-sm text-zinc-600 whitespace-pre-wrap">{lab.description}</p>
        </div>
      )}

      {lab.materials && lab.materials.length > 0 && (
        <div className="rounded-xl border bg-white p-4">
          <h2 className="mb-3 font-semibold text-zinc-800">Материалы</h2>
          <div className="space-y-2">
            {lab.materials.map((url, i) => (
              <a
                key={i}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800"
              >
                <Download className="h-4 w-4" />
                Материал {i + 1}
              </a>
            ))}
          </div>
        </div>
      )}

      {lab.isTeamWork && submission?.teammates && submission.teammates.length > 0 && (
        <div className="rounded-xl border bg-white p-4">
          <h2 className="mb-3 font-semibold text-zinc-800">Напарники</h2>
          <div className="flex flex-wrap gap-2">
            {submission.teammates.map((t) => (
              <Badge key={t.id} variant="outline">
                {t.name}
              </Badge>
            ))}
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
          <a
            href={submission.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800"
          >
            <Download className="h-4 w-4" />
            {submission.fileName ?? 'Загруженный файл'}
            {submission.submittedAt && (
              <span className="ml-2 text-zinc-400">
                {formatDate(submission.submittedAt)}
              </span>
            )}
          </a>
        )}

        <div>
          <input
            ref={fileRef}
            type="file"
            className="hidden"
            onChange={handleUpload}
          />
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
  );
}
