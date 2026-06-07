'use client';

interface Bar {
  label: string;
  value: number;
  /** 0..max — used to color by grade band when max is 5 */
  color?: string;
}

interface Props {
  bars: Bar[];
  max?: number;
  unit?: string;
  height?: number;
}

function gradeColor(v: number): string {
  if (v >= 4.5) return '#16a34a';
  if (v >= 3.5) return '#65a30d';
  if (v >= 2.5) return '#ca8a04';
  return '#dc2626';
}

/** Minimal horizontal bar chart — no external charting dependency. */
export function BarChart({ bars, max = 5, unit = '' }: Props) {
  if (bars.length === 0) {
    return <p className="text-sm text-zinc-400">Недостаточно данных для графика</p>;
  }
  return (
    <div className="space-y-2.5">
      {bars.map((b) => {
        const pct = Math.max(0, Math.min(100, (b.value / max) * 100));
        const color = b.color ?? gradeColor(b.value);
        return (
          <div key={b.label} className="flex items-center gap-3">
            <span className="w-32 shrink-0 truncate text-sm text-zinc-600" title={b.label}>
              {b.label}
            </span>
            <div className="relative h-5 flex-1 overflow-hidden rounded-full bg-zinc-100">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${pct}%`, backgroundColor: color }}
              />
            </div>
            <span className="w-12 shrink-0 text-right text-sm font-semibold text-zinc-800">
              {b.value.toFixed(unit ? 0 : 1)}
              {unit}
            </span>
          </div>
        );
      })}
    </div>
  );
}
