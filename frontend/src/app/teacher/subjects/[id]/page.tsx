'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import type { SubjectWork } from '@/types';
import { formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Plus, Pencil, FlaskConical, FileText, Mic, PenLine, Users } from 'lucide-react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

interface SubjectDetail {
  id: number;
  name: string;
  works: SubjectWork[];
}

const typeLabels: Record<SubjectWork['type'], string> = {
  lab: 'Лабораторная',
  practice: 'Практическая',
  test: 'Контрольная',
  oral: 'Устный опрос',
};

const typeIcons: Record<SubjectWork['type'], React.ReactNode> = {
  lab: <FlaskConical className="h-4 w-4" />,
  practice: <PenLine className="h-4 w-4" />,
  test: <FileText className="h-4 w-4" />,
  oral: <Mic className="h-4 w-4" />,
};

const EMPTY_FORM: Partial<SubjectWork> = {
  title: '',
  type: 'lab',
  deadline: '',
  description: '',
  isTeamWork: false,
  maxTeamSize: 2,
};

export default function TeacherSubjectPage() {
  const { id } = useParams<{ id: string }>();
  const [subject, setSubject] = useState<SubjectDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SubjectWork | null>(null);
  const [form, setForm] = useState<Partial<SubjectWork>>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get<SubjectDetail>(`/subjects/${id}`)
      .then(setSubject)
      .catch(() => setSubject(null))
      .finally(() => setLoading(false));
  }, [id]);

  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY_FORM, subjectId: Number(id) });
    setOpen(true);
  }

  function openEdit(work: SubjectWork) {
    setEditing(work);
    setForm(work);
    setOpen(true);
  }

  async function handleSave() {
    if (!form.title || !form.type) return;
    setSaving(true);
    try {
      if (editing) {
        const updated = await api.put<SubjectWork>(`/works/${editing.id}`, form);
        setSubject((s) =>
          s ? { ...s, works: s.works.map((w) => (w.id === editing.id ? updated : w)) } : s,
        );
      } else {
        const created = await api.post<SubjectWork>('/works', form);
        setSubject((s) => (s ? { ...s, works: [...s.works, created] } : s));
      }
      setOpen(false);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="h-full overflow-y-auto p-6 text-zinc-400">Загрузка...</div>;
  if (!subject) return <div className="h-full overflow-y-auto p-6 text-red-500">Предмет не найден</div>;

  return (
    <div className="h-full overflow-y-auto p-6">
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-zinc-500 mb-1">
            <Link href="/teacher/journal" className="hover:text-zinc-700">Журнал</Link>
            <ChevronRight className="h-3 w-3" />
            <span>{subject.name}</span>
          </div>
          <h1 className="text-2xl font-bold text-zinc-900">{subject.name}</h1>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          Добавить работу
        </Button>
      </div>

      <div className="space-y-3">
        {subject.works.length === 0 ? (
          <p className="text-sm text-zinc-400">Нет работ. Добавьте первую.</p>
        ) : (
          subject.works.map((work) => (
            <div
              key={work.id}
              className="flex items-start justify-between gap-3 rounded-xl border bg-white p-4 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-600">
                  {typeIcons[work.type]}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-zinc-900">{work.title}</h3>
                    <Badge variant="outline" className="text-xs">
                      {typeLabels[work.type]}
                    </Badge>
                    {work.isTeamWork && (
                      <Badge variant="outline" className="text-xs gap-1">
                        <Users className="h-3 w-3" />
                        Командная
                      </Badge>
                    )}
                  </div>
                  {work.deadline && (
                    <p className="text-sm text-zinc-500 mt-0.5">
                      Дедлайн: {formatDate(work.deadline)}
                    </p>
                  )}
                  {work.description && (
                    <p className="text-sm text-zinc-600 mt-1 line-clamp-2">{work.description}</p>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => openEdit(work)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Link href={`/teacher/labs/${work.id}`}>
                  <Button variant="outline" size="sm">
                    Сдачи
                  </Button>
                </Link>
              </div>
            </div>
          ))
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? 'Редактировать работу' : 'Новая работа'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Название</Label>
              <Input
                value={form.title ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Лабораторная работа №1"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Тип</Label>
              <Select
                value={form.type}
                onValueChange={(v) => setForm((f) => ({ ...f, type: v as SubjectWork['type'] }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(typeLabels).map(([v, l]) => (
                    <SelectItem key={v} value={v}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Дедлайн</Label>
              <Input
                type="date"
                value={form.deadline ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Описание</Label>
              <Textarea
                value={form.description ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                rows={3}
              />
            </div>
            <div className="flex items-center gap-3">
              <input
                id="team"
                type="checkbox"
                checked={form.isTeamWork ?? false}
                onChange={(e) => setForm((f) => ({ ...f, isTeamWork: e.target.checked }))}
                className="h-4 w-4 rounded border-zinc-300"
              />
              <Label htmlFor="team">Командная работа</Label>
              {form.isTeamWork && (
                <Input
                  type="number"
                  min={2}
                  max={10}
                  value={form.maxTeamSize ?? 2}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, maxTeamSize: Number(e.target.value) }))
                  }
                  className="w-20"
                />
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setOpen(false)}>
                Отмена
              </Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? 'Сохранение...' : 'Сохранить'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
    </div>
  );
}
