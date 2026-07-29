import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { cn } from '../utils/format';

export interface SelectOption {
  value: string;
  label: string;
  meta?: string;
  color?: string;
}

interface SearchableSelectProps {
  options: SelectOption[];
  value: string | null;
  onChange: (value: string | null) => void;
  placeholder?: string;
  label?: string;
  disabled?: boolean;
  allowClear?: boolean;
}

export function SearchableSelect({
  options,
  value,
  onChange,
  placeholder = 'Search…',
  label,
  disabled,
  allowClear = true,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  const selected = options.find((o) => o.value === value) || null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) => o.label.toLowerCase().includes(q) || o.meta?.toLowerCase().includes(q),
    );
  }, [options, query]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  return (
    <div ref={rootRef} className="relative w-full">
      {label && (
        <label className="mb-1.5 block text-sm font-medium text-ink-soft">{label}</label>
      )}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'flex w-full items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2.5 text-left text-sm transition',
          'hover:border-felt-bright/40 focus:border-felt-bright focus:outline-none focus:ring-2 focus:ring-felt-bright/20',
          disabled && 'cursor-not-allowed opacity-50',
          open && 'border-felt-bright ring-2 ring-felt-bright/20',
        )}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {selected?.color && (
          <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: selected.color }} />
        )}
        <span className={cn('flex-1 truncate', !selected && 'text-ink-soft/60')}>
          {selected?.label || placeholder}
        </span>
        {allowClear && selected && !disabled && (
          <span
            role="button"
            tabIndex={-1}
            onClick={(e) => {
              e.stopPropagation();
              onChange(null);
            }}
            className="rounded p-0.5 text-ink-soft hover:bg-mist hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
          </span>
        )}
        <ChevronDown className={cn('h-4 w-4 text-ink-soft transition', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="absolute z-40 mt-1.5 w-full overflow-hidden rounded-xl border border-line bg-surface shadow-xl shadow-ink/10 animate-fade-in">
          <div className="flex items-center gap-2 border-b border-line px-3 py-2">
            <Search className="h-4 w-4 text-ink-soft" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type to filter…"
              className="w-full bg-transparent text-sm outline-none placeholder:text-ink-soft/50"
            />
          </div>
          <ul id={listId} role="listbox" className="max-h-56 overflow-y-auto py-1">
            {filtered.length === 0 && (
              <li className="px-3 py-3 text-sm text-ink-soft">No matches</li>
            )}
            {filtered.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <li key={opt.value}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={cn(
                      'flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-mist',
                      isSelected && 'bg-felt/5 font-medium text-felt',
                    )}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                  >
                    {opt.color && (
                      <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: opt.color }} />
                    )}
                    <span className="flex-1 truncate">{opt.label}</span>
                    {opt.meta && <span className="text-xs text-ink-soft">{opt.meta}</span>}
                    {isSelected && <Check className="h-4 w-4 text-felt-bright" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

interface MultiSearchableSelectProps {
  options: SelectOption[];
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  label?: string;
  disabled?: boolean;
}

export function MultiSearchableSelect({
  options,
  values,
  onChange,
  placeholder = 'Add players…',
  label,
  disabled,
}: MultiSearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = options.filter((o) => values.includes(o.value));
  const available = useMemo(() => {
    const q = query.trim().toLowerCase();
    return options.filter((o) => {
      if (values.includes(o.value)) return false;
      if (!q) return true;
      return o.label.toLowerCase().includes(q) || o.meta?.toLowerCase().includes(q);
    });
  }, [options, values, query]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  return (
    <div ref={rootRef} className="relative w-full">
      {label && (
        <label className="mb-1.5 block text-sm font-medium text-ink-soft">{label}</label>
      )}
      <div
        className={cn(
          'min-h-[46px] w-full rounded-xl border border-line bg-surface px-2.5 py-2 transition',
          open && 'border-felt-bright ring-2 ring-felt-bright/20',
          disabled && 'opacity-50',
        )}
      >
        <div className="flex flex-wrap gap-1.5">
          {selected.map((opt) => (
            <span
              key={opt.value}
              className="inline-flex items-center gap-1.5 rounded-lg bg-felt/10 px-2 py-1 text-xs font-medium text-felt"
            >
              {opt.color && (
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: opt.color }} />
              )}
              {opt.label}
              {!disabled && (
                <button
                  type="button"
                  className="rounded hover:bg-felt/10"
                  onClick={() => onChange(values.filter((v) => v !== opt.value))}
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </span>
          ))}
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              setOpen(true);
              setTimeout(() => inputRef.current?.focus(), 0);
            }}
            className="px-1.5 py-1 text-sm text-ink-soft/70 hover:text-ink"
          >
            {selected.length === 0 ? placeholder : '+ Add'}
          </button>
        </div>
      </div>

      {open && !disabled && (
        <div className="absolute z-40 mt-1.5 w-full overflow-hidden rounded-xl border border-line bg-surface shadow-xl shadow-ink/10 animate-fade-in">
          <div className="flex items-center gap-2 border-b border-line px-3 py-2">
            <Search className="h-4 w-4 text-ink-soft" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search players…"
              className="w-full bg-transparent text-sm outline-none placeholder:text-ink-soft/50"
            />
          </div>
          <ul className="max-h-56 overflow-y-auto py-1">
            {available.length === 0 && (
              <li className="px-3 py-3 text-sm text-ink-soft">No players left to add</li>
            )}
            {available.map((opt) => (
              <li key={opt.value}>
                <button
                  type="button"
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-mist"
                  onClick={() => {
                    onChange([...values, opt.value]);
                    setQuery('');
                  }}
                >
                  {opt.color && (
                    <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: opt.color }} />
                  )}
                  <span className="flex-1 truncate">{opt.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
