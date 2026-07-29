import type { ReactNode } from 'react';
import { cn } from '../utils/format';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-4 py-16 text-center', className)}>
      {icon && <div className="mb-4 text-felt-bright/50">{icon}</div>}
      <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-sm text-ink-soft">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function LoadingBlock({ className }: { className?: string }) {
  return (
    <div className={cn('animate-pulse space-y-3', className)}>
      <div className="h-4 w-1/3 rounded bg-line" />
      <div className="h-24 rounded-xl bg-line/70" />
      <div className="h-24 rounded-xl bg-line/50" />
    </div>
  );
}

export function ErrorBlock({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-6 text-center">
      <p className="text-sm font-medium text-danger">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 text-sm font-semibold text-felt underline-offset-2 hover:underline"
        >
          Try again
        </button>
      )}
    </div>
  );
}
