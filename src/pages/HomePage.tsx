import { Link } from 'react-router-dom';
import { ArrowRight, Dices, Sparkles, Trophy, Users } from 'lucide-react';
import { api } from '../api/client';
import { useAsyncData } from '../hooks/useAsyncData';
import { ActivityFeed } from '../components/ActivityFeed';
import { Avatar } from '../components/Avatar';
import { RankBadge } from '../components/RankBadge';
import { HeroBackdrop } from '../components/PhotoGallery';
import { ErrorBlock, LoadingBlock } from '../components/States';

export function HomePage() {
  const { data, loading, error, reload } = useAsyncData(() => api.getDashboard(), []);

  if (loading) return <LoadingBlock className="mt-4" />;
  if (error || !data) return <ErrorBlock message={error || 'Failed to load'} onRetry={reload} />;

  const { settings, currentSeason, topPlayers, recentActivity, stats } = data;

  return (
    <div className="space-y-10">
      <HeroBackdrop>
        <p className="mb-4 inline-flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-gold-soft">
          <Sparkles className="h-3.5 w-3.5" />
          {currentSeason?.name || 'Season'}
        </p>
        <h1 className="max-w-xl font-display text-4xl font-extrabold leading-[0.98] tracking-tight text-white sm:text-5xl md:text-[3.5rem] lg:text-6xl">
          {settings.clubName}
        </h1>
        <p className="mt-5 max-w-md text-base leading-relaxed text-leaf/95 sm:text-lg">
          Earn XP, climb seasonal ranks, and unlock titles with every game night.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link
            to="/leaderboard"
            className="inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-3 text-sm font-bold text-ink shadow-[0_12px_28px_-10px_rgba(198,134,42,0.65)] transition hover:bg-gold-soft"
          >
            <Trophy className="h-4 w-4" />
            View Leaderboard
          </Link>
          <Link
            to="/players"
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/6 px-5 py-3 text-sm font-semibold text-cream backdrop-blur transition hover:border-white/40 hover:bg-white/12"
          >
            Browse Players
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </HeroBackdrop>

      <section className="animate-fade-up stagger-2">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-ink">Season leaders</h2>
            <p className="mt-1 text-sm text-ink-soft">Top ranks for {currentSeason?.name || 'this season'}</p>
          </div>
          <Link to="/leaderboard" className="text-sm font-semibold text-felt hover:underline">
            Full board →
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {topPlayers.map((p, i) => (
            <Link
              key={p.playerId}
              to={`/players/${p.playerId}`}
              className={`group flex items-center gap-4 rounded-2xl panel-glass p-4 transition hover:border-felt-bright/40 ${
                i === 0 ? 'sm:order-2 sm:-mt-2 sm:pb-6' : i === 1 ? 'sm:order-1' : 'sm:order-3'
              }`}
            >
              <RankBadge rank={p.rank} size={i === 0 ? 'lg' : 'md'} />
              <Avatar name={p.playerName} color={p.avatarColor} size={i === 0 ? 'lg' : 'md'} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display font-semibold text-ink group-hover:text-felt">
                  {p.playerName}
                </p>
                <p className="text-sm font-medium text-gold">{p.seasonXp.toLocaleString()} XP</p>
              </div>
            </Link>
          ))}
          {topPlayers.length === 0 && (
            <p className="col-span-full text-sm text-ink-soft">No games recorded this season yet.</p>
          )}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 animate-fade-up stagger-3">
        {[
          { icon: Users, label: 'Players', value: stats.totalPlayers },
          { icon: Dices, label: 'Games in library', value: stats.totalGames },
          { icon: Trophy, label: 'Results logged', value: stats.totalResults },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl panel-glass px-4 py-4">
            <div className="flex items-center gap-2 text-felt-bright">
              <s.icon className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-soft">{s.label}</span>
            </div>
            <p className="mt-2 font-display text-3xl font-bold text-ink">{s.value}</p>
          </div>
        ))}
      </section>

      <section className="animate-fade-up stagger-4">
        <h2 className="mb-4 font-display text-xl font-bold text-ink">Recent activity</h2>
        <div className="rounded-2xl panel-glass px-4 py-2">
          <ActivityFeed items={recentActivity} />
        </div>
      </section>
    </div>
  );
}
