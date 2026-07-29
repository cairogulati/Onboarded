import { useMemo, useState, type FormEvent } from 'react';
import {
  Coins,
  Dices,
  Loader2,
  Settings2,
  Trophy,
  UserPlus,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { useAsyncData } from '../hooks/useAsyncData';
import { MultiSearchableSelect, SearchableSelect } from '../components/SearchableSelect';
import { ErrorBlock, LoadingBlock } from '../components/States';
import type { Difficulty } from '../types';
import { DIFFICULTY_LABELS } from '../utils/format';
import { cn } from '../utils/format';

type Tab = 'record' | 'players' | 'games' | 'redeem' | 'settings';

const TABS: { id: Tab; label: string; icon: typeof Trophy }[] = [
  { id: 'record', label: 'Record game', icon: Trophy },
  { id: 'players', label: 'Players', icon: UserPlus },
  { id: 'games', label: 'Games', icon: Dices },
  { id: 'redeem', label: 'Redeem XP', icon: Coins },
  { id: 'settings', label: 'Settings', icon: Settings2 },
];

export function AdminPage() {
  const { isAdmin, login } = useAuth();
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md animate-fade-up">
        <div className="rounded-3xl border border-line bg-surface/80 p-6 sm:p-8">
          <h1 className="font-display text-2xl font-bold text-ink">Admin sign-in</h1>
          <p className="mt-2 text-sm text-ink-soft">
            Public pages are open to everyone. Sign in to record results and manage the club.
          </p>
          <form
            className="mt-6 space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              setLoggingIn(true);
              setLoginError(null);
              try {
                await login(password);
              } catch (err) {
                setLoginError(err instanceof Error ? err.message : 'Login failed');
              } finally {
                setLoggingIn(false);
              }
            }}
          >
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink-soft">Admin password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-line bg-cream px-3 py-2.5 text-sm outline-none focus:border-felt-bright focus:ring-2 focus:ring-felt-bright/20"
                placeholder="Enter password"
                autoComplete="current-password"
                required
              />
            </div>
            {loginError && <p className="text-sm text-danger">{loginError}</p>}
            <button
              type="submit"
              disabled={loggingIn}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-felt px-4 py-3 text-sm font-bold text-cream transition hover:bg-felt-mid disabled:opacity-60"
            >
              {loggingIn && <Loader2 className="h-4 w-4 animate-spin" />}
              Sign in
            </button>
            {api.isMock && (
              <p className="text-center text-xs text-ink-soft">Demo password: <code className="rounded bg-mist px-1">admin123</code></p>
            )}
          </form>
        </div>
      </div>
    );
  }

  return <AdminDashboard />;
}

function AdminDashboard() {
  const [tab, setTab] = useState<Tab>('record');
  const { data, loading, error, reload } = useAsyncData(async () => {
    const [players, games, settingsData] = await Promise.all([
      api.getPlayers(),
      api.getGames(),
      api.getSettings(),
    ]);
    return { players, games, ...settingsData };
  }, []);

  if (loading) return <LoadingBlock />;
  if (error || !data) return <ErrorBlock message={error || 'Failed to load'} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <h1 className="font-display text-3xl font-bold text-ink">Admin</h1>
        <p className="mt-1 text-sm text-ink-soft">Fast workflows for game night — searchable pickers prevent duplicates.</p>
      </div>

      <div className="flex gap-1 overflow-x-auto pb-1 animate-fade-up stagger-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              'inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition',
              tab === t.id ? 'bg-felt text-cream' : 'bg-surface text-ink-soft border border-line hover:bg-mist',
            )}
          >
            <t.icon className="h-3.5 w-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-line bg-surface/80 p-4 sm:p-6 animate-fade-up stagger-2">
        {tab === 'record' && (
          <RecordGameForm
            players={data.players}
            games={data.games}
            xpRates={data.settings.xpRates}
            onDone={reload}
          />
        )}
        {tab === 'players' && <AddPlayerForm onDone={reload} />}
        {tab === 'games' && <AddGameForm onDone={reload} games={data.games} />}
        {tab === 'redeem' && (
          <RedeemForm players={data.players} rate={data.settings.redemptionRate} onDone={reload} />
        )}
        {tab === 'settings' && (
          <SettingsForm settings={data.settings} seasons={data.seasons} onDone={reload} />
        )}
      </div>
    </div>
  );
}

function SuccessBanner({ message }: { message: string }) {
  return (
    <div className="mb-4 flex items-center gap-2 rounded-xl border border-felt-bright/30 bg-felt/5 px-3 py-2.5 text-sm font-medium text-felt">
      <CheckCircle2 className="h-4 w-4 text-felt-bright" />
      {message}
    </div>
  );
}

function RecordGameForm({
  players,
  games,
  xpRates,
  onDone,
}: {
  players: { id: string; name: string; avatarColor: string }[];
  games: { id: string; name: string; difficulty: Difficulty }[];
  xpRates: Record<Difficulty, { participation: number; winBonus: number }>;
  onDone: () => void;
}) {
  const [gameId, setGameId] = useState<string | null>(null);
  const [playerIds, setPlayerIds] = useState<string[]>([]);
  const [winnerIds, setWinnerIds] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const game = games.find((g) => g.id === gameId);
  const winnerOptions = useMemo(
    () => players.filter((p) => playerIds.includes(p.id)).map((p) => ({
      value: p.id,
      label: p.name,
      color: p.avatarColor,
    })),
    [players, playerIds],
  );

  const preview = useMemo(() => {
    if (!game || playerIds.length === 0) return null;
    const rates = xpRates[game.difficulty];
    const winnerXp = rates.participation + rates.winBonus;
    const winnerSet = new Set(winnerIds);
    return playerIds.map((id) => {
      const p = players.find((x) => x.id === id)!;
      const isWinner = winnerSet.has(id);
      return {
        name: p.name,
        xp: isWinner ? winnerXp : Math.round(winnerXp * 0.2),
        isWinner,
      };
    });
  }, [game, playerIds, winnerIds, players, xpRates]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!gameId || winnerIds.length === 0 || playerIds.length === 0) {
      setError('Select game, players, and at least one winner');
      return;
    }
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const result = await api.recordResult({ gameId, playerIds, winnerIds, notes });
      const names = result.winnerNames?.length
        ? result.winnerNames
        : result.winnerName
          ? [result.winnerName]
          : ['Winner'];
      const winLabel =
        names.length === 1
          ? names[0]
          : names.length === 2
            ? `${names[0]} & ${names[1]}`
            : `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`;
      setSuccess(`Recorded ${result.gameName} — ${winLabel} win! Stats & XP updated.`);
      setGameId(null);
      setPlayerIds([]);
      setWinnerIds([]);
      setNotes('');
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to record');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <h2 className="font-display text-lg font-bold text-ink">Record a game</h2>
        <p className="text-sm text-ink-soft">
          Select one or more winners — each gets full XP; others get 20%.
        </p>
      </div>
      {success && <SuccessBanner message={success} />}
      {error && <p className="text-sm text-danger">{error}</p>}

      <SearchableSelect
        label="Game"
        options={games.map((g) => ({
          value: g.id,
          label: g.name,
          meta: DIFFICULTY_LABELS[g.difficulty],
        }))}
        value={gameId}
        onChange={setGameId}
        placeholder="Search games…"
      />
      <MultiSearchableSelect
        label="Players"
        options={players.map((p) => ({
          value: p.id,
          label: p.name,
          color: p.avatarColor,
        }))}
        values={playerIds}
        onChange={(ids) => {
          setPlayerIds(ids);
          setWinnerIds((prev) => prev.filter((id) => ids.includes(id)));
        }}
      />
      <MultiSearchableSelect
        label="Winners"
        options={winnerOptions}
        values={winnerIds}
        onChange={setWinnerIds}
        placeholder={playerIds.length ? 'Add winners…' : 'Add players first'}
        disabled={playerIds.length === 0}
      />
      <div>
        <label className="mb-1.5 block text-sm font-medium text-ink-soft">Notes (optional)</label>
        <input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full rounded-xl border border-line bg-cream px-3 py-2.5 text-sm outline-none focus:border-felt-bright focus:ring-2 focus:ring-felt-bright/20"
          placeholder="Close game, house rules…"
        />
      </div>

      {preview && (
        <div className="rounded-xl border border-line bg-mist/40 px-3 py-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-soft">XP preview</p>
          <ul className="space-y-1">
            {preview.map((p) => (
              <li key={p.name} className="flex justify-between text-sm">
                <span className={p.isWinner ? 'font-semibold text-felt' : 'text-ink'}>
                  {p.name}{p.isWinner ? ' ★' : ''}
                </span>
                <span className="font-display font-bold text-gold">+{p.xp}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        type="submit"
        disabled={busy}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gold px-4 py-3 text-sm font-bold text-ink transition hover:bg-gold-soft disabled:opacity-60 sm:w-auto sm:px-8"
      >
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        Save result
      </button>
    </form>
  );
}

function AddPlayerForm({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        setSuccess(null);
        try {
          const p = await api.addPlayer(name, email || undefined);
          setSuccess(`Added ${p.name}`);
          setName('');
          setEmail('');
          onDone();
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed');
        } finally {
          setBusy(false);
        }
      }}
    >
      <h2 className="font-display text-lg font-bold text-ink">Add player</h2>
      {success && <SuccessBanner message={success} />}
      {error && <p className="text-sm text-danger">{error}</p>}
      <Field label="Name" value={name} onChange={setName} required placeholder="Unique display name" />
      <Field label="Email (optional)" value={email} onChange={setEmail} type="email" />
      <Submit busy={busy} label="Add player" />
    </form>
  );
}

function AddGameForm({
  games,
  onDone,
}: {
  games: { id: string; name: string; difficulty: Difficulty; timesPlayed: number }[];
  onDone: () => void;
}) {
  const [name, setName] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [minPlayers, setMinPlayers] = useState('2');
  const [maxPlayers, setMaxPlayers] = useState('4');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError(null);
          setSuccess(null);
          try {
            const g = await api.addGame(
              name,
              difficulty,
              Number(minPlayers),
              Number(maxPlayers),
              description,
            );
            setSuccess(`Added ${g.name}`);
            setName('');
            setDescription('');
            onDone();
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed');
          } finally {
            setBusy(false);
          }
        }}
      >
        <h2 className="font-display text-lg font-bold text-ink">Add game</h2>
        {success && <SuccessBanner message={success} />}
        {error && <p className="text-sm text-danger">{error}</p>}
        <Field label="Game name" value={name} onChange={setName} required placeholder="Must be unique" />
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink-soft">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="Optional — blank shows Coming soon"
            className="w-full rounded-xl border border-line bg-cream px-3 py-2.5 text-sm outline-none focus:border-felt-bright focus:ring-2 focus:ring-felt-bright/20"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink-soft">Difficulty</label>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as Difficulty)}
            className="w-full rounded-xl border border-line bg-cream px-3 py-2.5 text-sm outline-none focus:border-felt-bright focus:ring-2 focus:ring-felt-bright/20"
          >
            {(Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((d) => (
              <option key={d} value={d}>{DIFFICULTY_LABELS[d]}</option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Min players" value={minPlayers} onChange={setMinPlayers} type="number" />
          <Field label="Max players" value={maxPlayers} onChange={setMaxPlayers} type="number" />
        </div>
        <Submit busy={busy} label="Add game" />
      </form>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-ink-soft">Library ({games.length})</h3>
        <ul className="max-h-48 space-y-1 overflow-y-auto text-sm">
          {games.map((g) => (
            <li key={g.id} className="flex justify-between rounded-lg bg-mist/50 px-3 py-2">
              <span>{g.name}</span>
              <span className="text-ink-soft">{DIFFICULTY_LABELS[g.difficulty]} · {g.timesPlayed}×</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function RedeemForm({
  players,
  rate,
  onDone,
}: {
  players: { id: string; name: string; avatarColor: string; spendableXp: number }[];
  rate: number;
  onDone: () => void;
}) {
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [xpSpent, setXpSpent] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const player = players.find((p) => p.id === playerId);
  const xp = Number(xpSpent) || 0;
  const discount = Math.round(xp * rate * 100) / 100;

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!playerId || xp <= 0) {
          setError('Select player and XP amount');
          return;
        }
        setBusy(true);
        setError(null);
        setSuccess(null);
        try {
          const r = await api.redeemXp({ playerId, xpSpent: xp, notes });
          setSuccess(`Redeemed ${r.xpSpent} XP for Rs ${r.discountAmount.toFixed(2)} off`);
          setXpSpent('');
          setNotes('');
          onDone();
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed');
        } finally {
          setBusy(false);
        }
      }}
    >
      <h2 className="font-display text-lg font-bold text-ink">Redeem XP</h2>
      <p className="text-sm text-ink-soft">Lifetime XP is unchanged. Only spendable XP decreases.</p>
      {success && <SuccessBanner message={success} />}
      {error && <p className="text-sm text-danger">{error}</p>}
      <SearchableSelect
        label="Player"
        options={players.map((p) => ({
          value: p.id,
          label: p.name,
          color: p.avatarColor,
          meta: `${p.spendableXp} XP`,
        }))}
        value={playerId}
        onChange={setPlayerId}
      />
      {player && (
        <p className="text-sm text-ink-soft">Available: <strong className="text-gold">{player.spendableXp}</strong> spendable XP</p>
      )}
      <Field label="XP to spend" value={xpSpent} onChange={setXpSpent} type="number" required />
      {xp > 0 && (
        <p className="text-sm font-medium text-felt">Discount: Rs {discount.toFixed(2)}</p>
      )}
      <Field label="Notes" value={notes} onChange={setNotes} placeholder="Optional" />
      <Submit busy={busy} label="Redeem" />
    </form>
  );
}

function SettingsForm({
  settings,
  seasons,
  onDone,
}: {
  settings: {
    clubName: string;
    xpRates: Record<Difficulty, { participation: number; winBonus: number }>;
    redemptionRate: number;
    currentSeasonId: string;
  };
  seasons: { id: string; name: string; startDate: string; endDate: string; active: boolean }[];
  onDone: () => void;
}) {
  const [clubName, setClubName] = useState(settings.clubName);
  const [redemptionRate, setRedemptionRate] = useState(String(settings.redemptionRate));
  const [rates, setRates] = useState(settings.xpRates);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [seasonName, setSeasonName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [makeActive, setMakeActive] = useState(false);

  return (
    <div className="space-y-8">
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError(null);
          setSuccess(null);
          try {
            await api.updateSettings({
              clubName,
              redemptionRate: Number(redemptionRate),
              xpRates: rates,
            });
            setSuccess('Settings saved');
            onDone();
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed');
          } finally {
            setBusy(false);
          }
        }}
      >
        <h2 className="font-display text-lg font-bold text-ink">Club settings</h2>
        {success && <SuccessBanner message={success} />}
        {error && <p className="text-sm text-danger">{error}</p>}
        <Field label="Club name" value={clubName} onChange={setClubName} required />
        <Field
          label="Redemption rate (Rs per XP)"
          value={redemptionRate}
          onChange={setRedemptionRate}
          type="number"
        />
        <div className="space-y-3">
          <p className="text-sm font-medium text-ink-soft">XP rates by difficulty</p>
          {(Object.keys(rates) as Difficulty[]).map((d) => (
            <div key={d} className="grid grid-cols-[100px_1fr_1fr] items-center gap-2">
              <span className="text-sm font-semibold capitalize text-ink">{d}</span>
              <input
                type="number"
                value={rates[d].participation}
                onChange={(e) =>
                  setRates({ ...rates, [d]: { ...rates[d], participation: Number(e.target.value) } })
                }
                className="rounded-lg border border-line bg-cream px-2 py-1.5 text-sm"
                aria-label={`${d} participation`}
              />
              <input
                type="number"
                value={rates[d].winBonus}
                onChange={(e) =>
                  setRates({ ...rates, [d]: { ...rates[d], winBonus: Number(e.target.value) } })
                }
                className="rounded-lg border border-line bg-cream px-2 py-1.5 text-sm"
                aria-label={`${d} win bonus`}
              />
            </div>
          ))}
          <p className="text-xs text-ink-soft">Columns: participation XP · win bonus XP</p>
        </div>
        <Submit busy={busy} label="Save settings" />
      </form>

      <div>
        <h3 className="font-display text-lg font-bold text-ink">Seasons</h3>
        <ul className="mt-3 space-y-1 text-sm">
          {seasons.map((s) => (
            <li key={s.id} className="flex justify-between rounded-lg bg-mist/50 px-3 py-2">
              <span>{s.name} ({s.startDate} → {s.endDate})</span>
              {s.active && <span className="font-semibold text-felt">Active</span>}
            </li>
          ))}
        </ul>
        <form
          className="mt-4 space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            try {
              await api.addSeason(seasonName, startDate, endDate, makeActive);
              setSeasonName('');
              setStartDate('');
              setEndDate('');
              setMakeActive(false);
              setSuccess('Season created');
              onDone();
            } catch (err) {
              setError(err instanceof Error ? err.message : 'Failed');
            } finally {
              setBusy(false);
            }
          }}
        >
          <Field label="New season name" value={seasonName} onChange={setSeasonName} required />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Start" value={startDate} onChange={setStartDate} type="date" required />
            <Field label="End" value={endDate} onChange={setEndDate} type="date" required />
          </div>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" checked={makeActive} onChange={(e) => setMakeActive(e.target.checked)} />
            Make active season
          </label>
          <Submit busy={busy} label="Add season" />
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  required,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink-soft">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        placeholder={placeholder}
        className="w-full rounded-xl border border-line bg-cream px-3 py-2.5 text-sm outline-none focus:border-felt-bright focus:ring-2 focus:ring-felt-bright/20"
      />
    </div>
  );
}

function Submit({ busy, label }: { busy: boolean; label: string }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="flex items-center justify-center gap-2 rounded-xl bg-felt px-6 py-2.5 text-sm font-bold text-cream transition hover:bg-felt-mid disabled:opacity-60"
    >
      {busy && <Loader2 className="h-4 w-4 animate-spin" />}
      {label}
    </button>
  );
}
