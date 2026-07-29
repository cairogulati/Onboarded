import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAsyncData } from '../hooks/useAsyncData';
import { Avatar } from '../components/Avatar';
import { RankBadge } from '../components/RankBadge';
import { TitleChip } from '../components/Badges';
import { ErrorBlock, LoadingBlock } from '../components/States';
import { cn } from '../utils/format';

export function LeaderboardPage() {
  const [seasonId, setSeasonId] = useState<string | undefined>(undefined);
  const { data, loading, error, reload } = useAsyncData(
    () => api.getLeaderboard(seasonId),
    [seasonId],
  );

  if (loading && !data) return <LoadingBlock />;
  if (error && !data) return <ErrorBlock message={error} onRetry={reload} />;
  if (!data) return null;

  const { season, seasons, entries } = data;
  const maxXp = Math.max(...entries.map((e) => e.seasonXp), 1);

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">Seasonal Leaderboard</h1>
        <p className="mt-2 text-ink-soft">
          Rankings by XP earned during {season?.name || 'the selected season'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2 animate-fade-up stagger-1">
        {seasons.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSeasonId(s.id)}
            className={cn(
              'rounded-xl px-4 py-2 text-sm font-semibold transition',
              (seasonId || season?.id) === s.id
                ? 'bg-felt text-cream'
                : 'bg-surface text-ink-soft hover:bg-mist border border-line',
            )}
          >
            {s.name}
            {s.active && (
              <span className="ml-1.5 text-[10px] uppercase tracking-wide text-gold-soft">Live</span>
            )}
          </button>
        ))}
      </div>

      {loading && <p className="text-sm text-ink-soft animate-pulse-soft">Updating ranks…</p>}

      <div className="overflow-hidden rounded-2xl border border-line bg-surface/80 animate-fade-up stagger-2">
        {/* Desktop header */}
        <div className="hidden grid-cols-[auto_1fr_auto_auto_auto] gap-4 border-b border-line bg-mist/50 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-ink-soft sm:grid md:px-6">
          <span className="w-10 text-center">Rank</span>
          <span>Player</span>
          <span className="w-24 text-right">Season XP</span>
          <span className="w-16 text-right">W/L</span>
          <span className="w-16 text-right">Win%</span>
        </div>

        <ul>
          {entries.map((entry, i) => (
            <li key={entry.playerId}>
              <Link
                to={`/players/${entry.playerId}`}
                className={cn(
                  'grid grid-cols-[auto_1fr_auto] items-center gap-3 border-b border-line/60 px-4 py-3.5 transition last:border-0 hover:bg-felt/[0.03] sm:grid-cols-[auto_1fr_auto_auto_auto] sm:gap-4 md:px-6',
                  entry.rank <= 3 && 'bg-gradient-to-r from-gold/[0.06] to-transparent',
                )}
                style={{ animationDelay: `${0.04 * i}s` }}
              >
                <div className="flex w-10 justify-center">
                  <RankBadge rank={entry.rank} size="sm" />
                </div>

                <div className="flex min-w-0 items-center gap-3">
                  <Avatar name={entry.playerName} color={entry.avatarColor} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate font-display font-semibold text-ink">{entry.playerName}</p>
                    <div className="mt-1 hidden flex-wrap gap-1 sm:flex">
                      {entry.titles.slice(-2).map((t) => (
                        <TitleChip key={t.id} name={t.name} icon={t.icon} />
                      ))}
                    </div>
                    {/* Mobile XP bar */}
                    <div className="mt-2 h-1.5 w-full max-w-[140px] overflow-hidden rounded-full bg-line sm:hidden">
                      <div
                        className="h-full rounded-full bg-gold"
                        style={{ width: `${(entry.seasonXp / maxXp) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-display text-sm font-bold text-gold sm:w-24">
                    {entry.seasonXp.toLocaleString()}
                  </p>
                  <p className="text-[10px] uppercase tracking-wide text-ink-soft sm:hidden">XP</p>
                </div>

                <p className="hidden w-16 text-right text-sm text-ink-soft sm:block">
                  {entry.wins}/{entry.gamesPlayed - entry.wins}
                </p>
                <p className="hidden w-16 text-right text-sm font-medium text-ink sm:block">
                  {entry.winRate}%
                </p>
              </Link>
            </li>
          ))}
          {entries.length === 0 && (
            <li className="px-6 py-12 text-center text-sm text-ink-soft">
              No players have earned XP this season yet.
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
