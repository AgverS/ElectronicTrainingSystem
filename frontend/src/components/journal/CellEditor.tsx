'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { AttendanceStatus } from '@/types';
import { cn } from '@/lib/utils';

interface Props {
  grade: number | null;
  attendance: AttendanceStatus;
  lessonStart?: string;
  lessonEnd?: string;
  position: { x: number; y: number };
  onGrade: (grade: number | null) => void;
  onAttendance: (a: AttendanceStatus) => void;
  /** Auto-detect attendance from arrival time vs. lesson start/end. */
  onArrival: (time: string) => void;
  onClose: () => void;
}

export function CellEditor({
  grade,
  attendance,
  lessonStart,
  lessonEnd,
  position,
  onGrade,
  onAttendance,
  onArrival,
  onClose,
}: Props) {
  const [raw, setRaw] = useState(grade?.toString() ?? '');
  const [arrival, setArrival] = useState(lessonStart?.slice(0, 5) ?? '09:00');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  function commitGrade() {
    if (raw === '') {
      onGrade(null);
    } else {
      const num = parseInt(raw, 10);
      if (!isNaN(num) && num >= 1 && num <= 5) onGrade(num);
    }
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === 'Enter') {
      commitGrade();
      onClose();
    }
    if (e.key === 'Escape') onClose();
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const v = e.target.value;
    if (v === '' || /^[1-5]$/.test(v)) setRaw(v);
  }

  const attendanceOptions: { value: AttendanceStatus; label: string; cls: string }[] = [
    { value: 'present', label: 'Был', cls: 'bg-green-100 text-green-700 border-green-200' },
    { value: 'late', label: 'Опоздал', cls: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
    { value: 'absent', label: 'Не был', cls: 'bg-red-100 text-red-700 border-red-200' },
  ];

  return createPortal(
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div
        className="fixed z-50 w-56 rounded-lg border bg-white p-3 shadow-xl"
        style={{ left: position.x, top: position.y }}
        onClick={(e) => e.stopPropagation()}
      >
        <p className="mb-1 text-xs font-medium text-zinc-500">Оценка (1–5)</p>
        <input
          ref={inputRef}
          value={raw}
          onChange={handleChange}
          onKeyDown={handleKey}
          onBlur={commitGrade}
          className="mb-3 w-16 rounded border px-2 py-1 text-center text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="—"
          inputMode="numeric"
        />

        <p className="mb-1 text-xs font-medium text-zinc-500">Посещаемость</p>
        <div className="mb-3 flex gap-1">
          {attendanceOptions.map((o) => (
            <button
              key={o.value}
              onClick={() => onAttendance(o.value)}
              className={cn(
                'flex-1 rounded border px-1.5 py-1 text-[11px] font-medium transition-colors',
                attendance === o.value ? o.cls : 'border-zinc-200 text-zinc-500 hover:bg-zinc-50',
              )}
            >
              {o.label}
            </button>
          ))}
        </div>

        {lessonStart && lessonEnd && (
          <div className="border-t pt-2">
            <p className="mb-1 text-xs font-medium text-zinc-500">
              Авто по времени ({lessonStart.slice(0, 5)}–{lessonEnd.slice(0, 5)})
            </p>
            <div className="flex items-center gap-1.5">
              <input
                type="time"
                value={arrival}
                onChange={(e) => setArrival(e.target.value)}
                className="flex-1 rounded border px-1.5 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={() => onArrival(arrival.length === 5 ? `${arrival}:00` : arrival)}
                className="rounded bg-blue-600 px-2 py-1 text-xs font-medium text-white hover:bg-blue-700"
              >
                Определить
              </button>
            </div>
          </div>
        )}
      </div>
    </>,
    document.body,
  );
}
