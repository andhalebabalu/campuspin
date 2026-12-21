'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Icon, type IconName } from '@/components/ui/icon';

const RECENT_KEY = 'cp-recent-searches';
const RECENT_MAX = 5;

/** Examples that really return results as typed (keyword search over names and categories). */
const EXAMPLES = ['veg mess', 'PG for girls', 'xerox', 'reading room', 'tiffin service'];

export function readRecentSearches(): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(RECENT_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

/** Remembers a search (newest first, no repeats, at most five). */
export function rememberSearch(text: string): void {
  const value = text.trim();
  if (!value) return;
  try {
    const next = [value, ...readRecentSearches().filter((item) => item.toLowerCase() !== value.toLowerCase())];
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next.slice(0, RECENT_MAX)));
  } catch {
    /* storage blocked */
  }
}

export interface SearchBoxCategory {
  label: string;
  icon: IconName;
  slug: string;
}

type Option =
  | { kind: 'recent'; key: string; text: string }
  | { kind: 'category'; key: string; category: SearchBoxCategory };

/**
 * The keyword field of the home search, as an ARIA combobox. Empty and unfocused, its placeholder
 * cycles through real examples. Focused, it lists recent searches (from this browser) and popular
 * categories; ↑ ↓ move through them, Enter picks, Esc closes. Typing filters the recent searches.
 */
export function SearchBox({
  value,
  onChange,
  onPickCategory,
  onSubmitText,
  categories,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  onPickCategory: (slug: string) => void;
  /** Enter on a recent search: search for it right away. */
  onSubmitText: (text: string) => void;
  categories: SearchBoxCategory[];
  className: string;
}) {
  const id = useId();
  const listId = `${id}-list`;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [recent, setRecent] = useState<string[]>([]);
  const [example, setExample] = useState(0);
  const [focused, setFocused] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  // Cycle the placeholder while the field is empty and not in use (never with reduced motion).
  useEffect(() => {
    if (focused || value) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setExample((index) => (index + 1) % EXAMPLES.length), 2800);
    return () => window.clearInterval(timer);
  }, [focused, value]);

  const q = value.trim().toLowerCase();
  const options: Option[] = [
    ...recent
      .filter((item) => !q || item.toLowerCase().includes(q))
      .map((text) => ({ kind: 'recent' as const, key: `r-${text}`, text })),
    ...(q ? [] : categories.map((category) => ({ kind: 'category' as const, key: `c-${category.slug}`, category }))),
  ];
  const shown = open && options.length > 0;

  function pick(option: Option) {
    setOpen(false);
    setActive(-1);
    if (option.kind === 'recent') {
      onChange(option.text);
      onSubmitText(option.text);
    } else {
      onPickCategory(option.category.slug);
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) setOpen(true);
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((index) => {
        const count = options.length;
        if (count === 0) return -1;
        return (index + step + count) % count;
      });
    } else if (event.key === 'Enter' && shown && active >= 0) {
      const option = options[active];
      if (option) {
        event.preventDefault();
        pick(option);
      }
    } else if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
      setActive(-1);
    }
  }

  const recentOptions = options.filter((option) => option.kind === 'recent');
  const categoryOptions = options.filter((option) => option.kind === 'category');
  const optionId = (index: number) => `${id}-opt-${index}`;

  return (
    <div
      ref={boxRef}
      className="relative"
      onBlur={(event) => {
        if (!boxRef.current?.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
          setActive(-1);
        }
      }}
    >
      <label htmlFor={`${id}-input`} className="sr-only">
        Search for mess, rooms, services
      </label>
      <Icon
        name="search"
        className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted"
      />
      <input
        id={`${id}-input`}
        type="search"
        role="combobox"
        aria-expanded={shown}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={shown && active >= 0 ? optionId(active) : undefined}
        autoComplete="off"
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => {
          setFocused(true);
          setRecent(readRecentSearches());
          setOpen(true);
        }}
        onBlurCapture={() => setFocused(false)}
        onKeyDown={onKeyDown}
        placeholder={`Try “${EXAMPLES[example]}”`}
        className={className}
      />

      {shown && (
        <div
          id={listId}
          role="listbox"
          aria-label="Suggestions"
          className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-xl border border-border bg-surface p-2 shadow-lg"
        >
          {recentOptions.length > 0 && (
            <div role="group" aria-label="Recent searches">
              <p className="px-3 pt-1 pb-1.5 text-xs font-semibold text-muted">Recent</p>
              {recentOptions.map((option) => {
                const index = options.indexOf(option);
                return (
                  <div
                    key={option.key}
                    id={optionId(index)}
                    role="option"
                    aria-selected={index === active}
                    tabIndex={-1}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => pick(option)}
                    onMouseEnter={() => setActive(index)}
                    className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink aria-selected:bg-surface-2"
                  >
                    <Icon name="clock" className="size-4 text-muted" />
                    {option.kind === 'recent' && option.text}
                  </div>
                );
              })}
            </div>
          )}
          {categoryOptions.length > 0 && (
            <div role="group" aria-label="Popular categories">
              <p className="px-3 pt-2 pb-1.5 text-xs font-semibold text-muted">Popular</p>
              <div className="grid grid-cols-2 gap-0.5">
                {categoryOptions.map((option) => {
                  const index = options.indexOf(option);
                  if (option.kind !== 'category') return null;
                  return (
                    <div
                      key={option.key}
                      id={optionId(index)}
                      role="option"
                      aria-selected={index === active}
                      tabIndex={-1}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => pick(option)}
                      onMouseEnter={() => setActive(index)}
                      className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink aria-selected:bg-surface-2"
                    >
                      <span className="flex size-7 items-center justify-center rounded-md bg-brand-tint">
                        <Icon name={option.category.icon} className="size-4" />
                      </span>
                      {option.category.label}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
