import { Link } from 'react-router-dom';
import {
  Calendar,
  Gift,
  Medal,
  Sparkles,
  Trophy,
  UserPlus,
  type LucideIcon,
} from 'lucide-react';
import type { ActivityItem } from '../types';
import { formatRelative } from '../utils/format';
import { cn } from '../utils/format';

const ICONS: Record<ActivityItem['type'], LucideIcon> = {
  result: Trophy,
  redemption: Gift,
  player: UserPlus,
  meetup: Calendar,
  achievement: Medal,
  title: Sparkles,
  season: Calendar,
};

export function ActivityFeed({
  items,
  className,
  compact,
}: {
  items: ActivityItem[];
  className?: string;
  compact?: boolean;
}) {
  const visibleItems = items.filter((i) => i.type !== 'meetup');

  if (visibleItems.length === 0) {
    return <p className="text-sm text-ink-soft">No recent activity yet.</p>;
  }

  return (
    <ul className={cn('space-y-0', className)}>
      {visibleItems.map((item, i) => {
        const Icon = ICONS[item.type] || Sparkles;
        return (
          <li
            key={item.id}
            className={cn(
              'flex gap-3 border-b border-line/70 py-3 last:border-0',
              !compact && 'animate-fade-up',
              `stagger-${Math.min(i + 1, 5)}`,
            )}
          >
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-felt/10 text-felt-bright">
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-ink">
                {item.playerId ? (
                  <>
                    <Link
                      to={`/players/${item.playerId}`}
                      className="font-semibold text-felt hover:underline"
                    >
                      {item.playerName || 'Player'}
                    </Link>
                    <span className="text-ink-soft">
                      {' '}
                      {item.message.replace(item.playerName || '', '').trim()}
                    </span>
                  </>
                ) : (
                  item.message
                )}
              </p>
              <p className="mt-0.5 text-xs text-ink-soft/80">{formatRelative(item.createdAt)}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
