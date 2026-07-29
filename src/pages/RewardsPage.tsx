import { Link } from 'react-router-dom';
import { Coins, Gift, Percent, Ticket } from 'lucide-react';
import { api } from '../api/client';
import { useAsyncData } from '../hooks/useAsyncData';
import { AchievementBadge, TitleChip } from '../components/Badges';
import { Avatar } from '../components/Avatar';
import { ErrorBlock, LoadingBlock } from '../components/States';

const EXAMPLE_XP_AMOUNTS = [40, 100, 200, 400];

export function RewardsPage() {
  const { data, loading, error, reload } = useAsyncData(() => api.getRewards(), []);

  if (loading) return <LoadingBlock />;
  if (error || !data) return <ErrorBlock message={error || 'Failed to load'} onRetry={reload} />;

  const { titles, achievements, redemptions, settings, players } = data;
  const rsPerXp = settings.redemptionRate;

  return (
    <div className="space-y-10">
      <div className="animate-fade-up">
        <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">Rewards</h1>
        <p className="mt-2 max-w-xl text-ink-soft">
          Earn lifetime XP from every game. Spend spendable XP for club-night discounts — lifetime totals never drop.
          See exact XP values on the{' '}
          <Link to="/games" className="font-semibold text-felt hover:underline">
            Games
          </Link>{' '}
          page.
        </p>
      </div>

      <section className="banner-shell overflow-hidden rounded-3xl felt-texture p-6 text-cream sm:p-8 animate-fade-up stagger-1">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold/20 text-gold-soft">
            <Gift className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-xl font-bold">What you can redeem XP for</h2>
            <p className="mt-2 max-w-2xl text-sm text-leaf/90">
              Spendable XP converts to a <strong className="text-gold-soft">club-night discount</strong> —
              use it toward venue fees, snacks, or other meetup costs. Ask an organizer at the next
              session; they log the redemption for you.
            </p>
            <p className="mt-3 text-sm font-semibold text-gold-soft">
              Rate: Rs {rsPerXp.toFixed(2)} per XP
              <span className="font-normal text-leaf/80">
                {' '}· 1 XP = Rs {rsPerXp.toFixed(2)} · 100 XP = Rs {(rsPerXp * 100).toFixed(2)}
              </span>
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4">
            <div className="flex items-center gap-2 text-gold-soft">
              <Percent className="h-4 w-4" />
              <h3 className="font-display text-sm font-bold">Club-night discount</h3>
            </div>
            <p className="mt-2 text-sm text-leaf/85">
              Any amount of spendable XP can be redeemed. The value is applied as rupees off your
              share of that night’s costs.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4">
            <div className="flex items-center gap-2 text-gold-soft">
              <Ticket className="h-4 w-4" />
              <h3 className="font-display text-sm font-bold">How it works</h3>
            </div>
            <ul className="mt-2 space-y-1.5 text-sm text-leaf/85">
              <li>Lifetime XP never decreases when you redeem.</li>
              <li>Only spendable XP is spent.</li>
              <li>Organizers record redemptions — players don’t self-redeem.</li>
            </ul>
          </div>
        </div>

        <div className="mt-6">
          <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-leaf">
            Example conversions
          </h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {EXAMPLE_XP_AMOUNTS.map((xp) => (
              <div
                key={xp}
                className="rounded-xl border border-white/10 bg-felt-mid/40 px-3 py-3 text-center"
              >
                <p className="font-display text-lg font-bold text-gold-soft">{xp} XP</p>
                <p className="mt-0.5 text-sm text-cream">
                  = Rs {(xp * rsPerXp).toFixed(rsPerXp * xp % 1 === 0 ? 0 : 2)} off
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="animate-fade-up stagger-2">
        <h2 className="mb-2 font-display text-xl font-bold text-ink">Titles</h2>
        <p className="mb-4 text-sm text-ink-soft">Unlocked automatically as lifetime XP grows</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {titles.map((t) => (
            <div key={t.id} className="rounded-2xl border border-line bg-surface/70 p-4">
              <TitleChip name={t.name} icon={t.icon} className="text-sm" />
              <p className="mt-3 text-sm text-ink-soft">{t.description}</p>
              <p className="mt-2 text-xs font-semibold text-gold">{t.xpThreshold.toLocaleString()} XP</p>
            </div>
          ))}
        </div>
      </section>

      <section className="animate-fade-up stagger-3">
        <h2 className="mb-2 font-display text-xl font-bold text-ink">Achievements</h2>
        <p className="mb-4 text-sm text-ink-soft">Milestone badges for wins, games, and variety</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {achievements.map((a) => (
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

      <section className="animate-fade-up stagger-4">
        <h2 className="mb-4 font-display text-xl font-bold text-ink">Spendable balances</h2>
        <div className="overflow-hidden rounded-2xl border border-line bg-surface/70">
          <ul>
            {[...players]
              .sort((a, b) => b.spendableXp - a.spendableXp)
              .map((p) => (
                <li key={p.id}>
                  <Link
                    to={`/players/${p.id}`}
                    className="flex items-center gap-3 border-b border-line/60 px-4 py-3 transition last:border-0 hover:bg-felt/[0.03]"
                  >
                    <Avatar name={p.name} color={p.avatarColor} size="sm" />
                    <span className="flex-1 font-medium text-ink">{p.name}</span>
                    <span className="inline-flex items-center gap-1 font-display text-sm font-bold text-gold">
                      <Coins className="h-3.5 w-3.5" />
                      {p.spendableXp.toLocaleString()}
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </section>

      <section className="animate-fade-up stagger-5">
        <h2 className="mb-4 font-display text-xl font-bold text-ink">Recent redemptions</h2>
        {redemptions.length === 0 ? (
          <p className="text-sm text-ink-soft">No redemptions yet.</p>
        ) : (
          <ul className="space-y-2">
            {redemptions.slice(0, 10).map((r) => (
              <li
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface/60 px-4 py-3 text-sm"
              >
                <span>
                  <Link to={`/players/${r.playerId}`} className="font-semibold text-felt hover:underline">
                    {r.playerName}
                  </Link>
                  {' '}redeemed {r.xpSpent} XP
                </span>
                <span className="font-semibold text-felt">Rs {r.discountAmount.toFixed(2)} off</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
