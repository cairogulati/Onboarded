import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Coins, Dices, Gift, Trophy } from 'lucide-react';
import { api } from '../api/client';
import { useAsyncData } from '../hooks/useAsyncData';
import { Avatar } from '../components/Avatar';
import { AchievementBadge, TitleChip } from '../components/Badges';
import { ActivityFeed } from '../components/ActivityFeed';
import { DifficultyBadge } from '../components/DifficultyBadge';
import { XpBar } from '../components/XpBar';
import { ErrorBlock, LoadingBlock } from '../components/States';
import { formatDate } from '../utils/format';

export function PlayerProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error, reload } = useAsyncData(
    () => api.getPlayer(id!),
    [id],
  );
  const { data: settingsData } = useAsyncData(() => api.getSettings(), []);

  if (loading) return <LoadingBlock />;
  if (error || !data) return <ErrorBlock message={error || 'Player not found'} onRetry={reload} />;

  const { player, results, redemptions, activity } = data;
  const rate = settingsData?.settings.redemptionRate ?? 0.25;
  const redeemableRs = Math.round(player.spendableXp * rate * 100) / 100;
  const nextTitleThreshold = [50, 200, 500, 1000, 2500, 5000].find((t) => t > player.lifetimeXp) || player.lifetimeXp + 500;

  return (
    <div className="space-y-8">
      <Link to="/players" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-felt">
        <ArrowLeft className="h-4 w-4" /> All players
      </Link>

      <section className="relative overflow-hidden rounded-3xl border border-line bg-surface/80 p-6 sm:p-8 animate-fade-up">
        <div
          className="absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-20 blur-2xl"
          style={{ backgroundColor: player.avatarColor }}
        />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar name={player.name} color={player.avatarColor} size="xl" />
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">{player.name}</h1>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {player.titles.map((t) => (
                <TitleChip key={t.id} name={t.name} icon={t.icon} />
              ))}
              {player.titles.length === 0 && (
                <span className="text-sm text-ink-soft">No titles yet — keep playing!</span>
              )}
            </div>
          </div>
        </div>

        <div className="relative mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Lifetime XP" value={player.lifetimeXp.toLocaleString()} accent />
          <Stat label="Spendable XP" value={player.spendableXp.toLocaleString()} icon={<Coins className="h-4 w-4" />} />
          <Stat label="Games / Wins" value={`${player.gamesPlayed} / ${player.wins}`} icon={<Dices className="h-4 w-4" />} />
          <Stat label="Win rate" value={`${player.winRate}%`} icon={<Trophy className="h-4 w-4" />} />
        </div>

        <div className="relative mt-6">
          <XpBar value={player.lifetimeXp} max={nextTitleThreshold} label="Progress to next title" />
        </div>

        <div className="relative mt-6 flex flex-col gap-3 rounded-2xl border border-gold/25 bg-gold/8 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold/20 text-gold">
              <Gift className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-ink">Redeemable at club nights</p>
              <p className="mt-1 text-sm text-ink-soft">
                Spendable XP buys a meetup discount (venue, snacks, etc.) at{' '}
                <span className="font-semibold text-ink">Rs {rate.toFixed(2)} per XP</span>.
              </p>
            </div>
          </div>
          <div className="sm:text-right">
            <p className="font-display text-2xl font-bold text-gold">
              Rs {redeemableRs.toFixed(redeemableRs % 1 === 0 ? 0 : 2)}
            </p>
            <Link to="/rewards" className="mt-1 inline-block text-sm font-semibold text-felt hover:underline">
              See what XP buys →
            </Link>
          </div>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="animate-fade-up stagger-2">
          <h2 className="mb-4 font-display text-xl font-bold text-ink">Achievements</h2>
          <div className="space-y-2">
            {player.achievements.length === 0 && (
              <p className="text-sm text-ink-soft">No achievements unlocked yet.</p>
            )}
            {player.achievements.map((a) => (
              <AchievementBadge
                key={a.id}
                name={a.name}
                description={a.description}
                icon={a.icon}
                earned
              />
            ))}
          </div>
        </section>

        <section className="animate-fade-up stagger-3">
          <h2 className="mb-4 font-display text-xl font-bold text-ink">Favorite games</h2>
          {player.favoriteGames.length === 0 ? (
            <p className="text-sm text-ink-soft">No games played yet.</p>
          ) : (
            <ul className="space-y-2">
              {player.favoriteGames.slice(0, 5).map((g) => (
                <li
                  key={g.gameId}
                  className="flex items-center justify-between rounded-xl border border-line bg-surface/60 px-4 py-3"
                >
                  <span className="font-medium text-ink">{g.gameName}</span>
                  <span className="text-sm text-ink-soft">{g.plays} play{g.plays === 1 ? '' : 's'}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="animate-fade-up stagger-4">
        <h2 className="mb-4 font-display text-xl font-bold text-ink">Recent games</h2>
        <div className="overflow-hidden rounded-2xl border border-line bg-surface/70">
          {results.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-ink-soft">No games recorded.</p>
          ) : (
            <ul>
              {results.slice(0, 10).map((r) => {
                const me = r.players?.find((p) => p.id === player.id);
                return (
                  <li
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-3 border-b border-line/60 px-4 py-3 last:border-0"
                  >
                    <div>
                      <p className="font-semibold text-ink">{r.gameName}</p>
                      <p className="text-xs text-ink-soft">
                        {formatDate(r.playedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {r.difficulty && <DifficultyBadge difficulty={r.difficulty} />}
                      <span
                        className={`rounded-lg px-2 py-1 text-xs font-bold ${
                          me?.isWinner ? 'bg-gold/20 text-gold' : 'bg-mist text-ink-soft'
                        }`}
                      >
                        {me?.isWinner ? 'Won' : 'Played'} · +{me?.xpEarned ?? 0} XP
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {redemptions.length > 0 && (
        <section>
          <h2 className="mb-4 font-display text-xl font-bold text-ink">XP redemptions</h2>
          <ul className="space-y-2">
            {redemptions.map((r) => (
              <li
                key={r.id}
                className="flex justify-between gap-3 rounded-xl border border-line bg-surface/60 px-4 py-3 text-sm"
              >
                <span>
                  −{r.xpSpent} XP
                  {r.notes ? ` — ${r.notes}` : ''}
                </span>
                <span className="font-semibold text-felt">Rs {r.discountAmount.toFixed(2)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="mb-4 font-display text-xl font-bold text-ink">Activity</h2>
        <div className="rounded-2xl border border-line bg-surface/70 px-4 py-2">
          <ActivityFeed items={activity} />
        </div>
      </section>
    </div>
  );
}

function Stat({
  label,
  value,
  accent,
  icon,
}: {
  label: string;
  value: string;
  accent?: boolean;
  icon?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-line/80 bg-mist/40 px-4 py-3">
      <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-soft">
        {icon}
        {label}
      </div>
      <p className={`mt-1 font-display text-2xl font-bold ${accent ? 'text-gold' : 'text-ink'}`}>
        {value}
      </p>
    </div>
  );
}
