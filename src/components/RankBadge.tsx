import { Crown, Medal, Trophy } from 'lucide-react';
import { cn } from '../utils/format';

export function RankBadge({ rank, size = 'md' }: { rank: number; size?: 'sm' | 'md' | 'lg' }) {
  const sizeCls = size === 'lg' ? 'h-12 w-12 text-lg' : size === 'sm' ? 'h-7 w-7 text-xs' : 'h-9 w-9 text-sm';
  if (rank === 1) {
    return (
      <div className={cn('inline-flex items-center justify-center rounded-full rank-medal-1 shadow-md', sizeCls)}>
        <Crown className={size === 'lg' ? 'h-6 w-6' : 'h-4 w-4'} />
      </div>
    );
  }
  if (rank === 2) {
    return (
      <div className={cn('inline-flex items-center justify-center rounded-full rank-medal-2 shadow-md', sizeCls)}>
        <Medal className={size === 'lg' ? 'h-5 w-5' : 'h-3.5 w-3.5'} />
      </div>
    );
  }
  if (rank === 3) {
    return (
      <div className={cn('inline-flex items-center justify-center rounded-full rank-medal-3 shadow-md', sizeCls)}>
        <Trophy className={size === 'lg' ? 'h-5 w-5' : 'h-3.5 w-3.5'} />
      </div>
    );
  }
  return (
    <div
      className={cn(
        'inline-flex items-center justify-center rounded-full bg-mist font-display font-bold text-ink-soft',
        sizeCls,
      )}
    >
      {rank}
    </div>
  );
}
