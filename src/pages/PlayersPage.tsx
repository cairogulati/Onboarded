import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { api } from '../api/client';
import { useAsyncData } from '../hooks/useAsyncData';
import { Avatar } from '../components/Avatar';
import { TitleChip } from '../components/Badges';
import { XpBar } from '../components/XpBar';
import { ErrorBlock, LoadingBlock, EmptyState } from '../components/States';

export function PlayersPage() {
  const { data, loading, error, reload } = useAsyncData(() => api.getPlayers(), []);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    if (!q) return data;
    return data.filter((p) => p.name.toLowerCase().includes(q));
  }, [data, query]);

  if (loading) return <LoadingBlock />;
  if (error || !data) return <ErrorBlock message={error || 'Failed to load'} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">Players</h1>
        <p className="mt-2 text-ink-soft">{data.length} club members</p>
      </div>

      <div className="relative max-w-md animate-fade-up stagger-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search players…"
          className="w-full rounded-xl border border-line bg-surface py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-felt-bright focus:ring-2 focus:ring-felt-bright/20"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No players found" description="Try a different search." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((player, i) => (
            <Link
              key={player.id}
              to={`/players/${player.id}`}
              className="group rounded-2xl border border-line bg-surface/80 p-4 transition hover:border-felt-bright/30 hover:shadow-md animate-fade-up"
              style={{ animationDelay: `${0.04 * (i % 6)}s` }}
            >
              <div className="flex items-center gap-3">
                <Avatar name={player.name} color={player.avatarColor} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display font-semibold text-ink group-hover:text-felt">
                    {player.name}
                  </p>
                  <p className="text-xs text-ink-soft">
                    {player.gamesPlayed} games · {player.wins} wins · {player.winRate}%
                  </p>
                </div>
              </div>
              <div className="mt-4">
                <XpBar value={player.lifetimeXp} max={Math.max(player.lifetimeXp, 500)} label="Lifetime" />
              </div>
              {player.titles.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {player.titles.slice(-2).map((t) => (
                    <TitleChip key={t.id} name={t.name} icon={t.icon} />
                  ))}
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
