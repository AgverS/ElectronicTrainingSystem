'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface Props {
  value: number | null;
  onSave: (grade: number | null) => void;
  onClose: () => void;
  position: { x: number; y: number };
}

export function GradeInput({ value, onSave, onClose, position }: Props) {
  const [raw, setRaw] = useState(value?.toString() ?? '');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  function commit() {
    const num = parseInt(raw);
    if (raw === '') {
      onSave(null);
    } else if (!isNaN(num) && num >= 1 && num <= 5) {
      onSave(num);
    } else {
      inputRef.current?.focus();
    }
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === 'Enter') commit();
    if (e.key === 'Escape') onClose();
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const v = e.target.value;
    if (v === '' || /^[1-5]$/.test(v)) setRaw(v);
  }

  return createPortal(
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div
        className="fixed z-50 rounded-lg border bg-white p-3 shadow-xl"
        style={{ left: position.x, top: position.y }}
      >
        <p className="mb-2 text-xs text-zinc-500">Оценка (1–5)</p>
        <input
          ref={inputRef}
          value={raw}
          onChange={handleChange}
          onKeyDown={handleKey}
          onBlur={commit}
          className="w-16 rounded border px-2 py-1 text-center text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="—"
        />
      </div>
    </>,
    document.body,
  );
}
