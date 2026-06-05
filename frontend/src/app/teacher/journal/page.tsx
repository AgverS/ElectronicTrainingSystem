'use client';

import { useEffect, useState, useCallback } from 'react';
import { api } from '@/lib/api';
import type { JournalData, JournalCell, JournalLesson, JournalStudent, AttendanceStatus } from '@/types';
import { formatDate, cn } from '@/lib/utils';
import { GradeInput } from '@/components/journal/GradeInput';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import Link from 'next/link';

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

export default function TeacherJournalPage() {
  const [subjects, setSubjects] = useState<SubjectGroup[]>([]);
  const [selected, setSelected] = useState<SubjectGroup | null>(null);
  const [data, setData] = useState<JournalData | null>(null);
  const [activeCell, setActiveCell] = useState<ActiveCell | null>(null);
  const [hovered, setHovered] = useState<HoveredInfo>({ row: null, col: null });
  const [loading, setLoading] = useState(true);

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
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    setActiveCell({
      studentId: student.id,
      lessonId: lesson.id,
      x: rect.left,
      y: rect.bottom + 4,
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

  async function addLesson() {
    if (!selected) return;
    const lesson = await api
      .post<JournalLesson>('/journal/lesson', {
        subjectId: selected.subjectId,
        groupId: selected.groupId,
        date: new Date().toISOString().slice(0, 10),
        type: 'lecture',
      })
      .catch(() => null);
    if (lesson && data) {
      setData({ ...data, lessons: [...data.lessons, lesson] });
    }
  }

  if (loading) return <div className="text-zinc-400">Загрузка...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-zinc-900">Журнал</h1>
        <Button onClick={addLesson} size="sm" className="gap-2">
          <Plus className="h-4 w-4" />
          Добавить занятие
        </Button>
      </div>

      {subjects.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {subjects.map((s) => (
            <button
              key={`${s.subjectId}-${s.groupId}`}
              onClick={() => setSelected(s)}
              className={cn(
                'rounded-full border px-3 py-1 text-sm font-medium transition-colors',
                selected?.subjectId === s.subjectId && selected?.groupId === s.groupId
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-zinc-700 hover:bg-zinc-50',
              )}
            >
              {s.subjectName} · {s.groupName}
            </button>
          ))}
        </div>
      )}

      {data && (
        <div className="overflow-auto rounded-xl border bg-white shadow-sm max-h-[calc(100vh-180px)]">
          <table className="min-w-full border-collapse text-sm select-none">
            <thead className="sticky top-0 z-10 bg-zinc-50">
              <tr className="border-b">
                <th className="sticky left-0 z-20 bg-zinc-50 px-4 py-3 text-left font-semibold text-zinc-700 min-w-[180px] border-r">
                  Студент
                </th>
                {data.lessons.map((l, ci) => (
                  <th
                    key={l.id}
                    className={cn(
                      'px-2 py-3 text-center font-medium text-zinc-500 min-w-[56px] border-r last:border-r-0 cursor-pointer',
                      hovered.col === ci && 'bg-blue-50',
                    )}
                    onMouseEnter={() => setHovered((h) => ({ ...h, col: ci }))}
                    onMouseLeave={() => setHovered((h) => ({ ...h, col: null }))}
                  >
                    <div className="text-xs">{formatDate(l.date).slice(0, 5)}</div>
                    <div className="text-[10px] text-zinc-400 capitalize">{l.type.slice(0, 3)}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.students.map((student, ri) => (
                <tr
                  key={student.id}
                  className={cn(
                    'border-b last:border-b-0 transition-colors',
                    student.isExpelled && 'opacity-40',
                    hovered.row === ri && 'bg-blue-50/50',
                  )}
                  onMouseEnter={() => setHovered((h) => ({ ...h, row: ri }))}
                  onMouseLeave={() => setHovered((h) => ({ ...h, row: null }))}
                >
                  <td
                    className={cn(
                      'sticky left-0 border-r px-4 py-2 font-medium text-zinc-800 whitespace-nowrap',
                      hovered.row === ri ? 'bg-blue-50' : 'bg-white',
                      student.isNew && 'text-green-700',
                    )}
                  >
                    <div className="flex items-center gap-2">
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
                    const isHoveredCell = hovered.row === ri && hovered.col === ci;
                    return (
                      <td
                        key={lesson.id}
                        className={cn(
                          'border-r last:border-r-0 px-1 py-1 text-center cursor-pointer transition-colors',
                          isHoveredCell && 'bg-blue-100',
                          hovered.col === ci && hovered.row !== ri && 'bg-blue-50/40',
                          cell?.attendance === 'absent' && 'bg-red-50',
                          cell?.attendance === 'late' && !cell.grade && 'bg-yellow-50',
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
                        ) : null}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeCell && (
        <GradeInput
          value={getCell(activeCell.studentId, activeCell.lessonId)?.grade ?? null}
          position={{ x: activeCell.x, y: activeCell.y }}
          onSave={(grade) => {
            updateCell(activeCell.studentId, activeCell.lessonId, { grade: grade as JournalCell['grade'] });
            setActiveCell(null);
          }}
          onClose={() => setActiveCell(null)}
        />
      )}

      <div className="text-xs text-zinc-400">
        ЛКМ — оценка · ПКМ — отсутствие · средняя кнопка — опоздание
      </div>
    </div>
  );
}
