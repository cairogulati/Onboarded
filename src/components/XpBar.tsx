import { cn } from '../utils/format';

interface XpBarProps {
  value: number;
  max?: number;
  label?: string;
  className?: string;
  showValue?: boolean;
}

export function XpBar({ value, max = 1000, label, className, showValue = true }: XpBarProps) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className={cn('w-full', className)}>
      {(label || showValue) && (
        <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm">
          {label && <span className="font-medium text-ink-soft">{label}</span>}
          {showValue && (
            <span className="font-display text-xs font-semibold text-gold">
              {value.toLocaleString()} XP
            </span>
          )}
        </div>
      )}
      <div className="h-2.5 overflow-hidden rounded-full bg-line/80">
        <div
          className="h-full rounded-full bg-gradient-to-r from-gold to-gold-soft transition-all duration-700 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
