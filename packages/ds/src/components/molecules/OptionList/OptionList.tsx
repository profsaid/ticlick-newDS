import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

export interface OptionListItem {
  /** The option's value (what `onPick` receives). */
  value: string;
  /** Row content. Default: the value as a truncated text (`flex-1 text-left truncate` in the editor, `truncate` in the filter). */
  content?: ReactNode;
  /** Text the search matches. Default: `value`. */
  searchText?: string;
}

export interface OptionListProps {
  /** `editor` = the list inside the field editor (`.fc-search` + `.fc-list`, 36 px rows, tick / check square) · `filter` = the filter field's menu (`.ff-menu`: `.ff-srch` + `.ff-list`, checkbox rows, "Select all" / "Clear Selection" footer). */
  variant?: 'editor' | 'filter';
  /** The options, in order. */
  options: OptionListItem[];
  /** Picked values. */
  selected?: string[];
  /** Several can be picked: check squares (`.fc-ck` / `.ff-ck`), rows stay open. Single: tick on the picked row, `onPick` closes. */
  multi?: boolean;
  /** Search box: `auto` shows it only when there are more than 5 options (the prototype's rule). */
  search?: boolean | 'auto';
  /** Search placeholder, e.g. "Search labels…". */
  searchPlaceholder?: string;
  /** Search aria-label, e.g. "Search University". */
  searchLabel?: string;
  /** `editor`, single: first row "no value" with a dashed circle (e.g. "Unassigned"); picking it calls `onNone`. */
  noneLabel?: string;
  /** `editor`: row "Create label “x”" shown when the typed text matches no option (labels). Receives the typed name. */
  onCreate?: (name: string) => void;
  /** `filter`: footer shown for multi lists: "Clear Selection" (red) when something is picked, else "Select all". */
  footer?: boolean;
  /** Called with the option value. Multi: toggle. */
  onPick?: (value: string) => void;
  /** `editor`: the none row was picked. */
  onNone?: () => void;
  /** `filter` footer: Select all. */
  onSelectAll?: () => void;
  /** `filter` footer: Clear Selection. */
  onClear?: () => void;
  /** Starting text of the search box (stories / docs: shows a filtered or empty result). */
  defaultQuery?: string;
  /** Focus the search box on mount (when there is one). */
  autoFocus?: boolean;
  className?: string;
}

const Tick = () => <Icon name="v:tickCircle" size={16} color="var(--c-primary-1000)" />;

/** Option list of the editors and filters: search only above 5 options, "No matches", single (tick) or multi (check squares), Arrow / Enter keys in the editor, footer with Select all ↔ Clear Selection in the filter. */
export function OptionList({
  variant = 'editor', options, selected = [], multi, search = 'auto', searchPlaceholder = 'Search…', searchLabel, noneLabel, onCreate, footer = true,
  onPick, onNone, onSelectAll, onClear, defaultQuery = '', autoFocus, className,
}: OptionListProps) {
  const [q, setQ] = useState(defaultQuery);
  const [hi, setHi] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const showSearch = search === 'auto' ? options.length > 5 : search;
  useEffect(() => {
    if (autoFocus) input.current?.focus();
  }, [autoFocus]);

  const s = q.toLowerCase();
  const match = (o: OptionListItem) => !s || (o.searchText ?? o.value).toLowerCase().includes(s);
  const noneShown = !!noneLabel && !multi && !(s && !noneLabel.toLowerCase().includes(s));
  const visOpts = options.filter(match);
  const visCount = visOpts.length + (noneShown ? 1 : 0);
  const hiC = Math.max(0, Math.min(visCount - 1, hi));
  const text = (o: OptionListItem) => o.content ?? (variant === 'filter' ? <span className="truncate">{o.value}</span> : <span className="flex-1 text-left truncate">{o.value}</span>);

  const key = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const n = Math.max(0, Math.min(visCount - 1, hiC + (e.key === 'ArrowDown' ? 1 : -1)));
      setHi(n);
      window.setTimeout(() => list.current?.querySelector('.hi')?.scrollIntoView({ block: 'nearest' }));
    } else if (e.key === 'Enter' && visCount) {
      e.preventDefault();
      e.stopPropagation();
      if (noneShown && hiC === 0) onNone?.();
      else onPick?.(visOpts[hiC - (noneShown ? 1 : 0)].value);
    }
  };
  // the keys are heard on the whole editor box (`.fc-ed`), like the prototype's `el.addEventListener('keydown')`, so they work whether the search box or the box itself has focus
  const latest = useRef(key);
  latest.current = key;
  useEffect(() => {
    const host = list.current?.closest('.fc-ed') ?? list.current?.parentElement; // filter variant has no `.fc-list`, so no host
    if (!host) return undefined;
    const h = (e: Event) => latest.current(e as KeyboardEvent);
    host.addEventListener('keydown', h);
    return () => host.removeEventListener('keydown', h);
  }, []);
  if (variant === 'filter') {
    const on = (v: string) => selected.includes(v);
    return (
      <div className={clsx('ff-menu', className)} role="listbox" aria-multiselectable={!!multi}>
        {showSearch ? (
          <div className="ff-srch">
            <input placeholder={searchPlaceholder} aria-label={searchLabel ?? 'Search'} value={q} onChange={(e) => setQ(e.target.value)} ref={input} />
          </div>
        ) : null}
        <div className="ff-list">
          {options.map((o) => (multi ? (
            <label key={o.value} className={clsx('opt', on(o.value) && 'on')} hidden={!match(o)}>
              <input type="checkbox" className="sr-only" checked={on(o.value)} onChange={() => onPick?.(o.value)} />
              <span className={clsx('ff-ck', on(o.value) && 'on')} aria-hidden="true">{on(o.value) ? '✓' : ''}</span>
              {text(o)}
            </label>
          ) : (
            <button key={o.value} type="button" className={clsx('opt', on(o.value) && 'on')} role="option" aria-selected={on(o.value)} hidden={!match(o)} onClick={() => onPick?.(o.value)}>
              <span className="flex-1 text-left truncate">{o.value}</span>
              {on(o.value) ? <Tick /> : null}
            </button>
          )))}
          <div className={clsx('ff-none', visOpts.length > 0 && 'hidden')}>No matches</div>
        </div>
        {multi && footer && options.length ? (
          <div className="ff-foot">
            {selected.length ? <button type="button" onClick={onClear}>Clear Selection</button> : <button type="button" onClick={onSelectAll}>Select all</button>}
          </div>
        ) : null}
      </div>
    );
  }

  const name = q.trim();
  const canCreate = !!onCreate && !!name && !options.some((o) => o.value.toLowerCase() === name.toLowerCase());
  return (
    <div className={clsx('contents', className)}>
      {showSearch ? (
        <div className="fc-srch">
          <input placeholder={searchPlaceholder} aria-label={searchLabel ?? 'Search'} value={q} onChange={(e) => { setQ(e.target.value); setHi(0); }} ref={input} />
        </div>
      ) : null}
      <div className="fc-list" role="listbox" aria-multiselectable={multi ? true : undefined} ref={list}>
        {!multi && noneLabel ? (
          <button type="button" role="option" data-none aria-selected={!selected.length} className={clsx(!selected.length && 'on', noneShown && hiC === 0 && 'hi')} hidden={!noneShown} onClick={() => onNone?.()}>
            <span className="w-5 h-5 rounded-full border border-dashed border-grey-400 shrink-0" />
            <span className="flex-1 text-left text-grey-700">{noneLabel}</span>
            {!selected.length ? <span className="ml-auto shrink-0 inline-flex"><Tick /></span> : null}
          </button>
        ) : null}
        {options.map((o) => {
          const sel = selected.includes(o.value);
          const idx = visOpts.indexOf(o);
          const hl = idx >= 0 && idx + (noneShown ? 1 : 0) === hiC;
          return (
            <button key={o.value} type="button" role="option" aria-selected={sel} hidden={!match(o)} className={clsx(sel && 'on', hl && 'hi')} onClick={() => onPick?.(o.value)}>
              {multi ? <span className={clsx('fc-ck', sel && 'on')}>{sel ? '✓' : ''}</span> : null}
              {text(o)}
              {!multi && sel ? <span className="ml-auto shrink-0 inline-flex"><Tick /></span> : null}
            </button>
          );
        })}
        <div className="fc-nores" hidden={visCount > 0 || canCreate}>No matches</div>
        {onCreate ? (
          <button type="button" className="fc-create" data-x="new" hidden={!canCreate} data-name={name} onClick={() => onCreate(name)}>
            <Icon name="v:plus" size={16} /><span className="truncate">Create label “{name}”</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
