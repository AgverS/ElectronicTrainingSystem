'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import type { Submission, SubjectWork } from '@/types';
import { formatDate, cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Download, ChevronRight, Check } from 'lucide-react';
import Link from 'next/link';

interface LabSubmissions extends SubjectWork {
  subjectName: string;
  submissions: Submission[];
}

export default function TeacherLabPage() {
  const { id } = useParams<{ id: string }>();
  const [lab, setLab] = useState<LabSubmissions | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState<Submission | null>(null);
  const [grade, setGrade] = useState('');
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get<LabSubmissions>(`/works/${id}/submissions`)
      .then(setLab)
      .catch(() => setLab(null))
      .finally(() => setLoading(false));
  }, [id]);

  function openReview(sub: Submission) {
    setReviewing(sub);
    setGrade(sub.grade?.toString() ?? '');
    setComment(sub.comment ?? '');
  }

  async function handleReview() {
    if (!reviewing || !lab) return;
    const gradeNum = parseInt(grade);
    if (grade && (isNaN(gradeNum) || gradeNum < 1 || gradeNum > 5)) return;
    setSaving(true);
    try {
      const updated = await api.patch<Submission>(`/submissions/${reviewing.id}`, {
        grade: grade ? gradeNum : null,
        comment,
      });
      setLab((l) =>
        l
          ? {
              ...l,
              submissions: l.submissions.map((s) => (s.id === updated.id ? updated : s)),
            }
          : l,
      );
      setReviewing(null);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="text-zinc-400">Загрузка...</div>;
  if (!lab) return <div className="text-red-500">Работа не найдена</div>;

  const checked = lab.submissions.filter((s) => s.grade !== null).length;
  const total = lab.submissions.length;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-zinc-500 mb-1">
          <Link href="/teacher/journal" className="hover:text-zinc-700">Журнал</Link>
          <ChevronRight className="h-3 w-3" />
          <Link href={`/teacher/subjects/${lab.subjectId}`} className="hover:text-zinc-700">
            {lab.subjectName}
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span>{lab.title}</span>
        </div>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-zinc-900">{lab.title}</h1>
          <div className="text-sm text-zinc-500">
            Проверено: <span className="font-semibold text-zinc-800">{checked}</span> / {total}
          </div>
        </div>
        {lab.deadline && (
          <p className="text-zinc-500 text-sm">Дедлайн: {formatDate(lab.deadline)}</p>
        )}
      </div>

      {lab.submissions.length === 0 ? (
        <p className="text-sm text-zinc-400">Нет сданных работ</p>
      ) : (
        <div className="space-y-3">
          {lab.submissions.map((sub) => (
            <div
              key={sub.id}
              className="flex items-start justify-between gap-3 rounded-xl border bg-white p-4 shadow-sm"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-zinc-900">{sub.studentName}</span>
                  {sub.grade !== null && (
                    <span
                      className={cn(
                        'inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold',
                        sub.grade >= 4
                          ? 'bg-green-100 text-green-700'
                          : sub.grade === 3
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-red-100 text-red-700',
                      )}
                    >
                      {sub.grade}
                    </span>
                  )}
                  {sub.grade === null && sub.fileUrl && (
                    <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 text-xs">
                      Ожидает проверки
                    </Badge>
                  )}
                </div>
                {sub.submittedAt && (
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Сдано: {formatDate(sub.submittedAt)}
                  </p>
                )}
                {sub.comment && (
                  <p className="text-sm text-zinc-600 mt-1 line-clamp-2">{sub.comment}</p>
                )}
                {sub.teammates && sub.teammates.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {sub.teammates.map((t) => (
                      <Badge key={t.id} variant="outline" className="text-xs py-0">
                        {t.name}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {sub.fileUrl && (
                  <a
                    href={sub.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border text-zinc-500 hover:text-zinc-800 transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </a>
                )}
                <Button
                  variant={sub.grade !== null ? 'outline' : 'default'}
                  size="sm"
                  onClick={() => openReview(sub)}
                  className="gap-1.5"
                >
                  {sub.grade !== null ? (
                    <>
                      <Check className="h-3 w-3" />
                      Изменить
                    </>
                  ) : (
                    'Проверить'
                  )}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!reviewing} onOpenChange={(o) => !o && setReviewing(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Проверка: {reviewing?.studentName}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Оценка (1–5)</Label>
              <Input
                value={grade}
                onChange={(e) => {
                  const v = e.target.value;
                  if (v === '' || /^[1-5]$/.test(v)) setGrade(v);
                }}
                placeholder="—"
                className="w-20 text-center font-bold"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Комментарий</Label>
              <Textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
                placeholder="Комментарий для студента..."
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setReviewing(null)}>
                Отмена
              </Button>
              <Button onClick={handleReview} disabled={saving}>
                {saving ? 'Сохранение...' : 'Сохранить'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
