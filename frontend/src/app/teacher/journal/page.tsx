'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { JournalData, JournalCell, JournalLesson, JournalStudent, AttendanceStatus } from '@/types';
import { formatDate, cn } from '@/lib/utils';
import { CellEditor } from '@/components/journal/CellEditor';
import { exportTeacherJournalCsv } from '@/lib/export';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Download } from 'lucide-react';

const TIME_SLOTS: Record<string, string> = {
  '1': '09:00–10:30',
  '2': '10:45–12:15',
  '3': '13:00–14:30',
  '4': '14:45–16:15',
  '5': '16:30–18:00',
};

interface SubjectGroup {
  subjectId: number;
  subjectName: string;
  groupId: number;
  groupName: string;
}

interface ActiveCell {
  studentId: number;
  lessonId: number;
  x: number;
  y: number;
}

interface HoveredInfo {
  row: number | null;
  col: number | null;
}

const TYPE_LABELS: Record<string, string> = {
  lecture: 'Лекция',
  practice: 'Практика',
  lab: 'Лабораторная',
  test: 'Контрольная',
};

export default function TeacherJournalPage() {
  const [subjects, setSubjects] = useState<SubjectGroup[]>([]);
  const [selected, setSelected] = useState<SubjectGroup | null>(null);
  const [data, setData] = useState<JournalData | null>(null);
  const [activeCell, setActiveCell] = useState<ActiveCell | null>(null);
  const [hovered, setHovered] = useState<HoveredInfo>({ row: null, col: null });
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [newLesson, setNewLesson] = useState({ date: new Date().toISOString().slice(0, 10), type: 'lecture', room: '', slot: '1' });
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    api
      .get<SubjectGroup[]>('/journal/teacher/subjects')
      .then((s) => {
        setSubjects(s);
        if (s.length > 0) setSelected(s[0]);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selected) return;
    setData(null);
    api
      .get<JournalData>(
        `/journal/teacher?subjectId=${selected.subjectId}&groupId=${selected.groupId}`,
      )
      .then(setData)
      .catch(() => setData(null));
  }, [selected]);

  function getCell(studentId: number, lessonId: number): JournalCell | undefined {
    return data?.cells.find((c) => c.studentId === studentId && c.lessonId === lessonId);
  }

  async function updateCell(studentId: number, lessonId: number, patch: Partial<JournalCell>) {
    if (!data) return;
    const existing = getCell(studentId, lessonId);
    const updated: JournalCell = {
      studentId,
      lessonId,
      grade: existing?.grade ?? null,
      attendance: existing?.attendance ?? 'present',
      ...patch,
    };

    setData((prev) =>
      prev
        ? {
            ...prev,
            cells: prev.cells.some((c) => c.studentId === studentId && c.lessonId === lessonId)
              ? prev.cells.map((c) =>
                  c.studentId === studentId && c.lessonId === lessonId ? updated : c,
                )
              : [...prev.cells, updated],
          }
        : prev,
    );

    await api.post('/journal/cell', updated).catch(() => {});
  }

  function handleLeftClick(e: React.MouseEvent, student: JournalStudent, lesson: JournalLesson) {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setActiveCell({
      studentId: student.id,
      lessonId: lesson.id,
      x: rect.left,
      y: rect.bottom + 6,
    });
  }

  function handleMiddleClick(e: React.MouseEvent, student: JournalStudent, lesson: JournalLesson) {
    if (e.button !== 1) return;
    e.preventDefault();
    const cell = getCell(student.id, lesson.id);
    const next: AttendanceStatus = cell?.attendance === 'late' ? 'present' : 'late';
    updateCell(student.id, lesson.id, { attendance: next });
  }

  function handleRightClick(e: React.MouseEvent, student: JournalStudent, lesson: JournalLesson) {
    e.preventDefault();
    const cell = getCell(student.id, lesson.id);
    const next: AttendanceStatus = cell?.attendance === 'absent' ? 'present' : 'absent';
    updateCell(student.id, lesson.id, { attendance: next });
  }

  async function handleArrival(studentId: number, lessonId: number, arrivalTime: string) {
    const res = await api
      .post<{ attendance: AttendanceStatus }>('/journal/arrival', { studentId, lessonId, arrivalTime })
      .catch(() => null);
    if (res) {
      setData((prev) =>
        prev
          ? {
              ...prev,
              cells: prev.cells.some((c) => c.studentId === studentId && c.lessonId === lessonId)
                ? prev.cells.map((c) =>
                    c.studentId === studentId && c.lessonId === lessonId
                      ? { ...c, attendance: res.attendance }
                      : c,
                  )
                : [...prev.cells, { studentId, lessonId, grade: null, attendance: res.attendance }],
            }
          : prev,
      );
    }
  }

  async function handleAddLesson() {
    if (!selected) return;
    setAdding(true);
    const lesson = await api
      .post<JournalLesson>('/journal/lesson', {
        subjectId: selected.subjectId,
        groupId: selected.groupId,
        date: newLesson.date,
        type: newLesson.type,
        slot: newLesson.slot,
        room: newLesson.room || undefined,
      })
      .catch(() => null);
    if (lesson && data) {
      setData({ ...data, lessons: [...data.lessons, lesson] });
    }
    setAdding(false);
    setAddOpen(false);
  }

  if (loading) {
    return <div className="h-full flex items-center justify-center text-zinc-400">Загрузка...</div>;
  }

  const colCount = data?.lessons.length ?? 0;

  return (
    <div className="h-full flex flex-col overflow-hidden bg-white">
      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-3 shrink-0">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold text-zinc-900">Журнал</h1>
          {subjects.length > 1 && (
            <div className="flex flex-wrap gap-1.5">
              {subjects.map((s) => (
                <button
                  key={`${s.subjectId}-${s.groupId}`}
                  onClick={() => setSelected(s)}
                  className={cn(
                    'rounded-full border px-3 py-0.5 text-xs font-medium transition-colors',
                    selected?.subjectId === s.subjectId && selected?.groupId === s.groupId
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-zinc-600 hover:bg-zinc-50 border-zinc-300',
                  )}
                >
                  {s.subjectName} · {s.groupName}
                </button>
              ))}
            </div>
          )}
          {subjects.length === 1 && selected && (
            <span className="text-sm text-zinc-500">
              {selected.subjectName} · {selected.groupName}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-zinc-400 hidden lg:inline">
            ЛКМ — оценка · ПКМ — отсутствие · колёсико — опоздание
          </span>
          {data && data.lessons.length > 0 && (
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5"
              onClick={() => exportTeacherJournalCsv(data, `${selected?.subjectName ?? ''}_${selected?.groupName ?? ''}`)}
            >
              <Download className="h-3.5 w-3.5" />
              CSV
            </Button>
          )}
          <Button size="sm" className="gap-1.5" onClick={() => setAddOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            Занятие
          </Button>
        </div>
      </div>

      {/* Journal table */}
      <div className="flex-1 overflow-auto">
        {!data ? (
          <div className="flex h-full items-center justify-center text-zinc-400">Загрузка журнала...</div>
        ) : data.lessons.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-zinc-400">
            <p>Нет занятий. Добавьте первое занятие.</p>
            <Button size="sm" onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4 mr-1" />
              Добавить занятие
            </Button>
          </div>
        ) : (
          <table className="min-w-full border-collapse text-sm select-none">
            <thead className="sticky top-0 z-10 bg-zinc-50 shadow-sm">
              <tr>
                <th className="sticky left-0 z-20 bg-zinc-50 px-4 py-3 text-left font-semibold text-zinc-700 min-w-[220px] border-b border-r border-zinc-200">
                  Студент
                  <span className="ml-2 text-xs font-normal text-zinc-400">({data.students.length})</span>
                </th>
                {data.lessons.map((l, ci) => (
                  <th
                    key={l.id}
                    className={cn(
                      'px-2 py-2 text-center font-medium text-zinc-500 min-w-[52px] border-b border-r last:border-r-0 border-zinc-200 cursor-default',
                      hovered.col === ci && 'bg-blue-50',
                    )}
                    onMouseEnter={() => setHovered((h) => ({ ...h, col: ci }))}
                    onMouseLeave={() => setHovered((h) => ({ ...h, col: null }))}
                  >
                    <div className="text-xs font-semibold">{formatDate(l.date).slice(0, 5)}</div>
                    <div className="text-[10px] text-zinc-400 mt-0.5">{TYPE_LABELS[l.type]?.slice(0, 3) ?? l.type.slice(0, 3)}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.students.map((student, ri) => (
                <tr
                  key={student.id}
                  className={cn(
                    'border-b border-zinc-100 last:border-b-0 transition-colors',
                    student.isExpelled && 'opacity-40',
                    hovered.row === ri && 'bg-blue-50/30',
                  )}
                  onMouseEnter={() => setHovered((h) => ({ ...h, row: ri }))}
                  onMouseLeave={() => setHovered((h) => ({ ...h, row: null }))}
                >
                  <td
                    className={cn(
                      'sticky left-0 border-r border-zinc-200 px-4 py-2 font-medium text-zinc-800 whitespace-nowrap',
                      hovered.row === ri ? 'bg-blue-50' : 'bg-white',
                      student.isNew && 'text-green-700',
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-zinc-400 w-5 text-right shrink-0">{ri + 1}.</span>
                      {student.name}
                      {student.isNew && (
                        <span className="rounded-full bg-green-100 px-1.5 py-0.5 text-[10px] font-semibold text-green-700">
                          NEW
                        </span>
                      )}
                    </div>
                  </td>
                  {data.lessons.map((lesson, ci) => {
                    const cell = getCell(student.id, lesson.id);
                    const isHovered = hovered.row === ri && hovered.col === ci;
                    return (
                      <td
                        key={lesson.id}
                        className={cn(
                          'border-r last:border-r-0 border-zinc-100 px-1 py-1 text-center cursor-pointer transition-colors',
                          isHovered && 'bg-blue-100',
                          !isHovered && hovered.col === ci && 'bg-blue-50/40',
                          !isHovered && cell?.attendance === 'absent' && 'bg-red-50',
                          !isHovered && cell?.attendance === 'late' && !cell.grade && 'bg-yellow-50',
                        )}
                        onClick={(e) => handleLeftClick(e, student, lesson)}
                        onMouseDown={(e) => handleMiddleClick(e, student, lesson)}
                        onContextMenu={(e) => handleRightClick(e, student, lesson)}
                      >
                        {cell?.attendance === 'absent' && !cell.grade ? (
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-red-100 text-xs font-bold text-red-600">
                            Н
                          </span>
                        ) : cell?.attendance === 'late' && !cell.grade ? (
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-yellow-100 text-xs font-bold text-yellow-600">
                            О
                          </span>
                        ) : cell?.grade ? (
                          <span
                            className={cn(
                              'inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold',
                              cell.grade >= 4
                                ? 'bg-green-100 text-green-700'
                                : cell.grade === 3
                                  ? 'bg-yellow-100 text-yellow-700'
                                  : 'bg-red-100 text-red-700',
                            )}
                          >
                            {cell.grade}
                          </span>
                        ) : (
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full text-xs text-zinc-300">
                            —
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Cell editor popup */}
      {activeCell && (() => {
        const lesson = data?.lessons.find((l) => l.id === activeCell.lessonId);
        const cell = getCell(activeCell.studentId, activeCell.lessonId);
        return (
          <CellEditor
            grade={cell?.grade ?? null}
            attendance={cell?.attendance ?? 'present'}
            lessonStart={lesson?.startTime}
            lessonEnd={lesson?.endTime}
            position={{ x: activeCell.x, y: activeCell.y }}
            onGrade={(grade) =>
              updateCell(activeCell.studentId, activeCell.lessonId, {
                grade: grade as JournalCell['grade'],
              })
            }
            onAttendance={(attendance) =>
              updateCell(activeCell.studentId, activeCell.lessonId, { attendance })
            }
            onArrival={(time) => handleArrival(activeCell.studentId, activeCell.lessonId, time)}
            onClose={() => setActiveCell(null)}
          />
        );
      })()}

      {/* Add lesson dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Добавить занятие</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Дата</Label>
              <Input
                type="date"
                value={newLesson.date}
                onChange={(e) => setNewLesson((l) => ({ ...l, date: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Тип занятия</Label>
              <Select
                value={newLesson.type}
                onValueChange={(v) => setNewLesson((l) => ({ ...l, type: v ?? 'lecture' }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(TYPE_LABELS).map(([v, label]) => (
                    <SelectItem key={v} value={v}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Пара (время)</Label>
              <Select
                value={newLesson.slot}
                onValueChange={(v) => setNewLesson((l) => ({ ...l, slot: v ?? '1' }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(TIME_SLOTS).map(([v, label]) => (
                    <SelectItem key={v} value={v}>{v}-я пара · {label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Аудитория (необязательно)</Label>
              <Input
                placeholder="301"
                value={newLesson.room}
                onChange={(e) => setNewLesson((l) => ({ ...l, room: e.target.value }))}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setAddOpen(false)}>Отмена</Button>
              <Button onClick={handleAddLesson} disabled={adding || !newLesson.date}>
                {adding ? 'Добавление...' : 'Добавить'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
