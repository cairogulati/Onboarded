import { useMemo, useState } from 'react';
import { Dices, X } from 'lucide-react';
import { api } from '../api/client';
import { useAsyncData } from '../hooks/useAsyncData';
import { DifficultyBadge } from '../components/DifficultyBadge';
import { ErrorBlock, LoadingBlock, EmptyState } from '../components/States';
import { DIFFICULTY_LABELS } from '../utils/format';
import { DIFFICULTY_ORDER, loserXpFor, winnerXpFor } from '../utils/xp';
import type { Difficulty, Game } from '../types';

function gameDescription(game: Game) {
  const text = (game.description || '').trim();
  return text || 'Coming soon';
}

export function GamesPage() {
  const [selected, setSelected] = useState<Game | null>(null);
  const { data, loading, error, reload } = useAsyncData(async () => {
    const [games, settingsData] = await Promise.all([api.getGames(), api.getSettings()]);
    return { games, settings: settingsData.settings };
  }, []);

  const sorted = useMemo(() => {
    if (!data) return [];
    const order = Object.fromEntries(DIFFICULTY_ORDER.map((d, i) => [d, i])) as Record<string, number>;
    return [...data.games].sort((a, b) => {
      const d = (order[a.difficulty] ?? 99) - (order[b.difficulty] ?? 99);
      return d !== 0 ? d : a.name.localeCompare(b.name);
    });
  }, [data]);

  if (loading) return <LoadingBlock />;
  if (error || !data) return <ErrorBlock message={error || 'Failed to load'} onRetry={reload} />;

  const { settings } = data;
  const selectedRates = selected
    ? settings.xpRates[selected.difficulty as Difficulty] || settings.xpRates.medium
    : null;

  return (
    <div className="space-y-8">
      <div className="animate-fade-up">
        <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">Games & XP</h1>
        <p className="mt-2 max-w-xl text-ink-soft">
          Every game awards XP by difficulty. Winners get full XP; everyone else gets 20% of that amount.
          Tap a game for its description.
        </p>
      </div>

      <section className="animate-fade-up stagger-1">
        <h2 className="mb-3 font-display text-xl font-bold text-ink">Difficulty rates</h2>
        <div className="overflow-hidden rounded-2xl border border-line bg-surface/80">
          <div className="hidden grid-cols-[1fr_auto_auto_auto] gap-3 border-b border-line bg-mist/50 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-ink-soft sm:grid">
            <span>Difficulty</span>
            <span className="w-24 text-right">Winner XP</span>
            <span className="w-24 text-right">Loser XP</span>
            <span className="w-28 text-right">Breakdown</span>
          </div>
          <ul>
            {DIFFICULTY_ORDER.map((d) => {
              const rates = settings.xpRates[d];
              const win = winnerXpFor(rates);
              const lose = loserXpFor(rates);
              return (
                <li
                  key={d}
                  className="grid grid-cols-1 gap-2 border-b border-line/60 px-4 py-3 last:border-0 sm:grid-cols-[1fr_auto_auto_auto] sm:items-center sm:gap-3"
                >
                  <div className="flex items-center gap-2">
                    <DifficultyBadge difficulty={d} />
                    <span className="font-medium text-ink sm:hidden">{DIFFICULTY_LABELS[d]}</span>
                  </div>
                  <p className="font-display text-sm font-bold text-gold sm:w-24 sm:text-right">
                    <span className="mr-2 text-xs font-medium text-ink-soft sm:hidden">Winner</span>
                    {win} XP
                  </p>
                  <p className="text-sm text-ink-soft sm:w-24 sm:text-right">
                    <span className="mr-2 text-xs font-medium sm:hidden">Loser</span>
                    {lose} XP
                  </p>
                  <p className="text-xs text-ink-soft sm:w-28 sm:text-right">
                    {rates.participation}+{rates.winBonus}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
        <p className="mt-2 text-xs text-ink-soft">
          Breakdown = participation + win bonus (winners only). Losers receive 20% of winner XP.
        </p>
      </section>

      <section className="animate-fade-up stagger-2">
        <h2 className="mb-3 font-display text-xl font-bold text-ink">Game library</h2>
        {sorted.length === 0 ? (
          <EmptyState
            icon={<Dices className="h-10 w-10" />}
            title="No games yet"
            description="Admins can add games from the dashboard."
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-line bg-surface/80">
            <div className="hidden grid-cols-[1fr_auto_auto_auto_auto] gap-3 border-b border-line bg-mist/50 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-ink-soft md:grid">
              <span>Game</span>
              <span className="w-20 text-center">Tier</span>
              <span className="w-24 text-right">Win XP</span>
              <span className="w-24 text-right">Lose XP</span>
              <span className="w-16 text-right">Plays</span>
            </div>
            <ul>
              {sorted.map((g) => {
                const rates = settings.xpRates[g.difficulty as Difficulty] || settings.xpRates.medium;
                const win = winnerXpFor(rates);
                const lose = loserXpFor(rates);
                return (
                  <li key={g.id} className="border-b border-line/60 last:border-0">
                    <button
                      type="button"
                      onClick={() => setSelected(g)}
                      className="grid w-full grid-cols-1 gap-2 px-4 py-3.5 text-left transition hover:bg-felt/[0.04] md:grid-cols-[1fr_auto_auto_auto_auto] md:items-center md:gap-3"
                    >
                      <div>
                        <p className="font-display font-semibold text-ink">{g.name}</p>
                        <p className="mt-0.5 text-xs text-ink-soft md:hidden">
                          {g.minPlayers}–{g.maxPlayers} players · {g.timesPlayed} plays
                        </p>
                      </div>
                      <div className="md:flex md:w-20 md:justify-center">
                        <DifficultyBadge difficulty={g.difficulty} />
                      </div>
                      <p className="font-display text-sm font-bold text-gold md:w-24 md:text-right">
                        <span className="mr-2 text-xs font-medium text-ink-soft md:hidden">Winner</span>
                        +{win}
                      </p>
                      <p className="text-sm text-ink-soft md:w-24 md:text-right">
                        <span className="mr-2 text-xs font-medium md:hidden">Loser</span>
                        +{lose}
                      </p>
                      <p className="hidden text-sm text-ink-soft md:block md:w-16 md:text-right">
                        {g.timesPlayed}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>

      {selected && selectedRates && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-felt/70 p-4 backdrop-blur-sm animate-fade-in sm:items-center"
          role="dialog"
          aria-modal
          aria-labelledby="game-detail-title"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl border border-line bg-surface p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="game-detail-title" className="font-display text-2xl font-bold text-ink">
                  {selected.name}
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <DifficultyBadge difficulty={selected.difficulty} />
                  <span className="text-sm text-ink-soft">
                    {selected.minPlayers}–{selected.maxPlayers} players · {selected.timesPlayed} plays
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="rounded-full p-2 text-ink-soft hover:bg-mist hover:text-ink"
                aria-label="Close"
                onClick={() => setSelected(null)}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-soft">Description</h3>
              <p
                className={`mt-2 text-base leading-relaxed ${
                  (selected.description || '').trim() ? 'text-ink' : 'italic text-ink-soft'
                }`}
              >
                {gameDescription(selected)}
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-line bg-mist/40 px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-soft">Winner XP</p>
                <p className="mt-1 font-display text-xl font-bold text-gold">
                  +{winnerXpFor(selectedRates)}
                </p>
              </div>
              <div className="rounded-xl border border-line bg-mist/40 px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-soft">Loser XP</p>
                <p className="mt-1 font-display text-xl font-bold text-ink">
                  +{loserXpFor(selectedRates)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
