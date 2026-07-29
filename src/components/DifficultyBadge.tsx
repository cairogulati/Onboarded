import { cn, DIFFICULTY_COLORS, DIFFICULTY_LABELS } from '../utils/format';
import type { Difficulty } from '../types';

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty | string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold tracking-wide uppercase',
        DIFFICULTY_COLORS[difficulty] || 'bg-slate-100 text-slate-700',
      )}
    >
      {DIFFICULTY_LABELS[difficulty] || difficulty}
    </span>
  );
}
