import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  Dices,
  Gift,
  Home,
  LayoutDashboard,
  Menu,
  Trophy,
  Users,
  X,
  LogOut,
  Shield,
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api, prefetchScript } from '../api/client';
import { cn } from '../utils/format';

const NAV = [
  { to: '/', label: 'Home', icon: Home, end: true, prefetch: () => prefetchScript('dashboard') },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy, prefetch: () => prefetchScript('leaderboard') },
  { to: '/players', label: 'Players', icon: Users, prefetch: () => prefetchScript('players') },
  { to: '/games', label: 'Games', icon: Dices, prefetch: () => {
    prefetchScript('games');
    prefetchScript('settings');
  }},
  { to: '/rewards', label: 'Rewards', icon: Gift, prefetch: () => prefetchScript('rewards') },
];

export function Layout() {
  const { isAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-dvh min-h-screen w-full max-w-[100vw] flex-col overflow-x-clip">
      <header className="sticky top-0 z-50 border-b border-felt/20 bg-[#e8eef3]/85 backdrop-blur-md supports-[backdrop-filter]:bg-[#e8eef3]/72">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6">
          <Link
            to="/"
            className="group flex min-w-0 items-center gap-2.5"
            onClick={() => setMobileOpen(false)}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl felt-texture text-gold-soft ring-1 ring-white/15 transition group-hover:scale-[1.03]">
              <Dices className="h-5 w-5" />
            </span>
            <span className="truncate font-display text-base font-bold tracking-tight text-felt sm:text-lg">
              OnBoard&apos;ed - Noida
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onMouseEnter={item.prefetch}
                onFocus={item.prefetch}
                className={({ isActive }) =>
                  cn(
                    'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition',
                    isActive
                      ? 'bg-felt text-cream shadow-sm shadow-felt/20'
                      : 'text-ink-soft hover:bg-felt/6 hover:text-felt',
                  )
                }
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {item.label}
              </NavLink>
            ))}
            {isAdmin ? (
              <>
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    cn(
                      'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition',
                      isActive
                        ? 'bg-gold text-ink'
                        : 'text-gold hover:bg-gold/10',
                    )
                  }
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Admin
                </NavLink>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-ink-soft hover:bg-mist"
                  title="Sign out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <NavLink
                to="/admin"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-ink-soft hover:bg-felt/8 hover:text-felt"
              >
                <Shield className="h-4 w-4" />
                Admin
              </NavLink>
            )}
          </nav>

          <button
            type="button"
            className="shrink-0 rounded-lg p-2 text-ink-soft hover:bg-mist md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <nav className="border-t border-line bg-cream px-4 py-3 md:hidden animate-fade-in">
            <div className="flex flex-col gap-1">
              {NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => {
                    item.prefetch?.();
                    setMobileOpen(false);
                  }}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium',
                      isActive ? 'bg-felt text-cream' : 'text-ink-soft hover:bg-mist',
                    )
                  }
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium',
                    isActive ? 'bg-gold text-ink' : 'text-ink-soft hover:bg-mist',
                  )
                }
              >
                <LayoutDashboard className="h-4 w-4" />
                Admin
              </NavLink>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-ink-soft hover:bg-mist"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              )}
            </div>
          </nav>
        )}
      </header>

      <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>

      <footer className="border-t border-felt/15 bg-[#dfe7ee]/70 py-6 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-center text-xs text-ink-soft sm:flex-row sm:text-left sm:px-6">
          <p>
            <span className="font-display font-semibold text-felt">OnBoard&apos;ed - Noida</span>
            {' · '}Seasonal XP & redemption tracker
          </p>
          <p>
            {api.isMock ? 'Demo mode (mock data)' : 'Powered by Google Sheets'}
          </p>
        </div>
      </footer>
    </div>
  );
}
