import type { JournalData, JournalLesson } from '@/types';
import { formatDate } from '@/lib/utils';

const ATTENDANCE_LABEL: Record<string, string> = {
  present: 'присутствовал',
  absent: 'отсутствовал',
  late: 'опоздал',
};

function escapeCell(value: string | number | null | undefined): string {
  const s = value == null ? '' : String(value);
  if (/[";\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

/** Trigger a browser download of CSV text (with BOM for Excel Cyrillic support). */
export function downloadCsv(filename: string, rows: (string | number | null | undefined)[][]) {
  const csv = rows.map((r) => r.map(escapeCell).join(';')).join('\n');
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/** Student journal: one row per lesson. */
export function exportJournalCsv(data: JournalData) {
  const lessons = data.lessons as (JournalLesson & { subjectName?: string })[];
  const rows: (string | number | null | undefined)[][] = [
    ['Дата', 'Предмет', 'Тип', 'Оценка', 'Посещаемость'],
  ];
  for (const lesson of lessons) {
    const cell = data.cells.find((c) => c.lessonId === lesson.id);
    rows.push([
      formatDate(lesson.date),
      lesson.subjectName ?? '',
      lesson.type,
      cell?.grade ?? '',
      cell ? ATTENDANCE_LABEL[cell.attendance] ?? cell.attendance : '',
    ]);
  }
  downloadCsv('journal.csv', rows);
}

/** Teacher journal: matrix of students × lessons. */
export function exportTeacherJournalCsv(data: JournalData, title: string) {
  const header = ['Студент', ...data.lessons.map((l) => formatDate(l.date))];
  const rows: (string | number | null | undefined)[][] = [header];
  for (const student of data.students) {
    const row: (string | number | null | undefined)[] = [student.name];
    for (const lesson of data.lessons) {
      const cell = data.cells.find((c) => c.studentId === student.id && c.lessonId === lesson.id);
      if (!cell) row.push('');
      else if (cell.grade) row.push(cell.grade);
      else if (cell.attendance === 'absent') row.push('Н');
      else if (cell.attendance === 'late') row.push('О');
      else row.push('');
    }
    rows.push(row);
  }
  const safe = title.replace(/[^\p{L}\p{N}-]+/gu, '_');
  downloadCsv(`journal_${safe}.csv`, rows);
}
