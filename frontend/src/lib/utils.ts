import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatTime(time: string): string {
  return time.slice(0, 5);
}

export function gradeColor(grade: number | null): string {
  if (!grade) return '';
  if (grade >= 4) return 'text-green-600';
  if (grade === 3) return 'text-yellow-600';
  return 'text-red-600';
}
