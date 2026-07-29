import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin } from 'lucide-react';
import { api } from '../api/client';
import { useAsyncData } from '../hooks/useAsyncData';
import { DifficultyBadge } from '../components/DifficultyBadge';
import { ErrorBlock, LoadingBlock, EmptyState } from '../components/States';
import { formatDate } from '../utils/format';

export function MeetupsPage() {
  const { data, loading, error, reload } = useAsyncData(() => api.getMeetups(), []);

  if (loading) return <LoadingBlock />;
  if (error || !data) return <ErrorBlock message={error || 'Failed to load'} onRetry={reload} />;

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = data.filter((m) => m.date >= today);
  const past = data.filter((m) => m.date < today);

  return (
    <div className="space-y-8">
      <div className="animate-fade-up">
        <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">Meetups</h1>
        <p className="mt-2 text-ink-soft">Game nights past and upcoming</p>
      </div>

      {data.length === 0 && (
        <EmptyState title="No meetups yet" description="Admins can schedule meetups from the dashboard." />
      )}

      {upcoming.length > 0 && (
        <section className="animate-fade-up stagger-1">
          <h2 className="mb-4 font-display text-xl font-bold text-ink">Upcoming</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {upcoming.map((m) => (
              <MeetupCard key={m.id} meetup={m} highlight />
            ))}
          </div>
        </section>
      )}

      {past.length > 0 && (
        <section className="animate-fade-up stagger-2">
          <h2 className="mb-4 font-display text-xl font-bold text-ink">History</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {past.map((m) => (
              <MeetupCard key={m.id} meetup={m} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function MeetupCard({
  meetup,
  highlight,
}: {
  meetup: {
    id: string;
    date: string;
    location: string;
    notes: string;
    seasonName?: string;
    gameCount?: number;
    playerCount?: number;
  };
  highlight?: boolean;
}) {
  return (
    <Link
      to={`/meetups/${meetup.id}`}
      className={`block rounded-2xl border p-5 transition hover:shadow-md ${
        highlight
          ? 'border-felt/20 bg-gradient-to-br from-felt/5 to-surface hover:border-felt-bright/30'
          : 'border-line bg-surface/70 hover:border-felt-bright/20'
      }`}
    >
      <p className="font-display text-lg font-bold text-ink">
        {formatDate(meetup.date, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
      </p>
      <p className="mt-2 flex items-start gap-1.5 text-sm text-ink-soft">
        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        {meetup.location}
      </p>
      <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium text-ink-soft">
        {meetup.seasonName && (
          <span className="rounded-md bg-felt/10 px-2 py-0.5 text-felt">{meetup.seasonName}</span>
        )}
        <span>{meetup.gameCount || 0} games</span>
        <span>·</span>
        <span>{meetup.playerCount || 0} players</span>
      </div>
      {meetup.notes && <p className="mt-2 text-sm text-ink line-clamp-2">{meetup.notes}</p>}
    </Link>
  );
}

export function MeetupDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error, reload } = useAsyncData(() => api.getMeetup(id!), [id]);

  if (loading) return <LoadingBlock />;
  if (error || !data) return <ErrorBlock message={error || 'Meetup not found'} onRetry={reload} />;

  const { meetup, results } = data;

  return (
    <div className="space-y-6">
      <Link to="/meetups" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-felt">
        <ArrowLeft className="h-4 w-4" /> All meetups
      </Link>

      <section className="rounded-3xl border border-line bg-surface/80 p-6 sm:p-8 animate-fade-up">
        <p className="text-xs font-semibold uppercase tracking-wider text-felt-bright">
          {meetup.seasonName || 'Meetup'}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink">
          {formatDate(meetup.date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
        </h1>
        <p className="mt-3 flex items-center gap-1.5 text-ink-soft">
          <MapPin className="h-4 w-4" />
          {meetup.location}
        </p>
        {meetup.notes && <p className="mt-4 text-ink">{meetup.notes}</p>}
      </section>

      <section className="animate-fade-up stagger-2">
        <h2 className="mb-4 font-display text-xl font-bold text-ink">
          Games played ({results.length})
        </h2>
        {results.length === 0 ? (
          <EmptyState title="No results yet" description="Games recorded at this meetup will show up here." />
        ) : (
          <ul className="space-y-3">
            {results.map((r) => (
              <li key={r.id} className="rounded-2xl border border-line bg-surface/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display font-semibold text-ink">{r.gameName}</h3>
                    {r.difficulty && <DifficultyBadge difficulty={r.difficulty} />}
                  </div>
                  <p className="text-sm">
                    Winner:{' '}
                    <Link to={`/players/${r.winnerId}`} className="font-semibold text-felt hover:underline">
                      {r.winnerName}
                    </Link>
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {r.players?.map((p) => (
                    <Link
                      key={p.id}
                      to={`/players/${p.id}`}
                      className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                        p.isWinner ? 'bg-gold/20 text-gold' : 'bg-mist text-ink-soft'
                      }`}
                    >
                      {p.name} · +{p.xpEarned} XP
                    </Link>
                  ))}
                </div>
                {r.notes && <p className="mt-2 text-sm text-ink-soft">{r.notes}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
