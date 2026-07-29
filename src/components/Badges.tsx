import {
  Award,
  Brain,
  Crown,
  Dice5,
  Flame,
  Heart,
  Layers,
  Medal,
  Trophy,
  Users,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '../utils/format';

const ICONS: Record<string, LucideIcon> = {
  dice: Dice5,
  users: Users,
  brain: Brain,
  crown: Crown,
  trophy: Trophy,
  medal: Medal,
  zap: Zap,
  heart: Heart,
  flame: Flame,
  layers: Layers,
  award: Award,
};

export function BadgeIcon({ icon, className }: { icon: string; className?: string }) {
  const Icon = ICONS[icon] || Award;
  return <Icon className={cn('h-4 w-4', className)} />;
}

export function TitleChip({
  name,
  icon,
  className,
}: {
  name: string;
  icon: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-lg bg-felt/10 px-2.5 py-1 text-xs font-semibold text-felt',
        className,
      )}
    >
      <BadgeIcon icon={icon} className="h-3.5 w-3.5" />
      {name}
    </span>
  );
}

export function AchievementBadge({
  name,
  description,
  icon,
  earned,
  className,
}: {
  name: string;
  description: string;
  icon: string;
  earned?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-xl border px-3 py-3 transition',
        earned
          ? 'border-gold/30 bg-gradient-to-br from-gold-soft/15 to-transparent'
          : 'border-line bg-surface/60 opacity-55',
        className,
      )}
    >
      <div
        className={cn(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
          earned ? 'bg-gold/20 text-gold' : 'bg-mist text-ink-soft',
        )}
      >
        <BadgeIcon icon={icon} className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="font-display text-sm font-semibold text-ink">{name}</p>
        <p className="mt-0.5 text-xs text-ink-soft">{description}</p>
      </div>
    </div>
  );
}
