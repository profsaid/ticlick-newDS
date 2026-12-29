import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { useDismiss, useExpanded } from '@/components/molecules/Popover/usePlacement';

/** A menu row. A plain string is a label with no options. */
export interface DropdownOption {
  /** Row text (also the value passed to `onPick` and compared with `current`). */
  label: string;
  /** Registry icon shown before the label (18 px), e.g. `v:edit`. */
  icon?: string;
  /** Own graphic before the label instead of `icon` (a country flag). */
  svg?: ReactNode;
  /** Helper line under the label (`ddm-2`, e.g. the currency's name). The search also matches it. */
  sub?: string;
  /** Green "tick" pill after the label (the "Enrolled" mark). */
  badge?: string;
  /** Red text (`danger`). */
  danger?: boolean;
  /** Not selectable (`aria-disabled`). */
  disabled?: boolean;
  /** Tooltip text for a disabled row (`data-tip`). */
  tip?: string;
  /** Help line under the label (`data-h`, drawn by CSS so the search still matches the label only — prototype application status menu `.ddm.app-st`). */
  help?: string;
}
/** A small uppercase heading row that groups the options after it. */
export interface DropdownGroup { group: string }
export type DropdownItem = string | DropdownOption | DropdownGroup;

export interface DropdownMenuProps {
  /** Rows, groups and strings. */
  items: DropdownItem[];
  /** Called with the label and the index in `items`. The menu closes (`onClose`) first, as the prototype does. */
  onPick?: (label: string, index: number) => void;
  /** Label of the current value: that row gets the purple tint and a tick. */
  current?: string;
  /** Always show the search field (when there is at least one option). It also shows by itself when there are more than 5 options (groups do not count) or `field` contains "assign". `false` = never. */
  search?: boolean;
  /** The typed value can be added: a last row 'Add "x"' shows when no option is exactly that text; picking it calls `onPick(x, -1)`. */
  create?: boolean;
  /** Text shown when `items` is empty (prototype `o.empty`). Default "No options". */
  empty?: string;
  /** Field name: placeholder becomes "Search <field>…". */
  field?: string;
  /** Minimum width = the trigger width (anchored mode). Default 160 px. */
  fit?: boolean;
  /** Align the right edge to the trigger's right edge (anchored mode). */
  right?: boolean;
  /** The trigger. When given, the menu is portalled to `body`, `position:fixed`, 4 px under the trigger (flipped above when it does not fit) and clamped 8 px into the window. Without it the menu is drawn in the flow. */
  anchor?: HTMLElement | null;
  /** Shown / hidden. Default `true`. */
  open?: boolean;
  /** Esc, press outside (anchored) and after a pick. */
  onClose?: () => void;
  /** Focus the search field on open (prototype does). Default: on in anchored mode, off inline. */
  autoFocus?: boolean;
  /** Initial search text (stories: shows the "No results" state). */
  defaultQuery?: string;
  className?: string;
  /** Frozen v1.0.0 colour scope (`data-v1`): set by the frozen table components so the portalled menu keeps the v1.0.0 colours. */
  'data-v1'?: string;
}

const isGroup = (x: DropdownItem): x is DropdownGroup => typeof x !== 'string' && 'group' in x && x.group !== undefined;
const labelOf = (x: DropdownItem) => (typeof x === 'string' ? x : (x as DropdownOption).label);
/** What the search matches: the label and the helper line. */
const textOf = (x: DropdownItem) => (typeof x === 'string' ? x : `${(x as DropdownOption).label} ${(x as DropdownOption).sub ?? ''}`);

/** Search ignores accents and case (prototype `fold`). */
const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').toLowerCase();

/** Prototype `openMenu()` — `.popover.ddm`: optional search (fixed), scrolling list (T-005), groups, tick, danger and disabled rows. */
export function DropdownMenu({ items, onPick, current, search, create, empty, field, fit, right, anchor, open = true, onClose, autoFocus, defaultQuery, className, 'data-v1': dataV1 }: DropdownMenuProps) {
  const ref = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState(defaultQuery ?? '');
  const [hi, setHi] = useState(0);
  const optCount = items.filter((x) => !isGroup(x)).length;
  /* a table row's 3-dots menu never has a search box */
  const rowKebab = !!anchor?.closest('tbody') && /more|actions/i.test(anchor.getAttribute('aria-label') ?? '');
  const showSearch = !rowKebab && search !== false && ((!!search && (items.length > 0 || !!create)) || optCount > 5 || /assign/i.test(String(field ?? '')));

  const visible = useMemo(() => {
    const t = fold(q.trim());
    const rows = items.map((it, i) => ({ it, i, hide: !isGroup(it) && !fold(textOf(it)).includes(t) }));
    return rows.map((r, n) => {
      if (!isGroup(r.it)) return r;
      let v = false;
      for (let k = n + 1; k < rows.length && !isGroup(rows[k].it); k += 1) if (!rows[k].hide) v = true;
      return { ...r, hide: !v };
    });
  }, [items, q]);
  const navigable = visible.filter((r) => !r.hide && !isGroup(r.it) && !(r.it as DropdownOption).disabled);
  const hiIdx = navigable.length ? Math.max(0, Math.min(navigable.length - 1, hi)) : 0;
  const marked = showSearch || hi !== 0 ? navigable[hiIdx]?.i : undefined;
  const none = navigable.length === 0 && visible.every((r) => isGroup(r.it) || r.hide);
  const typed = q.trim();
  const showNew = !!create && !!typed && !visible.some((r) => !r.hide && !isGroup(r.it) && fold(labelOf(r.it).trim()) === fold(typed));
  const addNew = () => { onClose?.(); onPick?.(typed, -1); };

  useExpanded(anchor, open);
  useDismiss(ref, anchor, open, onClose);
  useEffect(() => { if (open && showSearch && (autoFocus ?? !!anchor)) input.current?.focus(); }, [open, showSearch, autoFocus, anchor]);
  /* filtering must not move or resize the menu; the first option that starts with the text is highlighted */
  useLayoutEffect(() => {
    const t = fold(q.trim());
    const list = ref.current?.querySelector<HTMLElement>('.ddm-l');
    if (!list || !showSearch || !q) return;
    list.scrollTop = 0;
    const k = navigable.findIndex((r) => fold(labelOf(r.it)).startsWith(t));
    if (t && k > 0) { setHi(k); list.querySelector(`[data-i="${navigable[k].i}"]`)?.scrollIntoView({ block: 'nearest' }); }
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const p = ref.current;
    if (!p || !anchor || !open) return;
    const r = anchor.getBoundingClientRect();
    p.style.minWidth = `${fit ? r.width : 160}px`;
    let left = right ? r.right - p.offsetWidth : r.left;
    left = Math.max(8, Math.min(left, innerWidth - p.offsetWidth - 8));
    let top = r.bottom + 4;
    if (top + p.offsetHeight > innerHeight - 8) top = Math.max(8, r.top - p.offsetHeight - 4);
    p.style.left = `${left}px`;
    p.style.top = `${top}px`;
    if (showSearch) {
      p.style.width = `${p.offsetWidth}px`;
      if (top < r.top) { p.style.top = 'auto'; p.style.bottom = `${innerHeight - r.top + 4}px`; }
    }
  }, [anchor, open, fit, right, items]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (it: DropdownItem, i: number) => {
    if (typeof it !== 'string' && !isGroup(it) && it.disabled) return;
    onClose?.();
    onPick?.(labelOf(it), i);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const n = Math.max(0, Math.min(navigable.length - 1, hiIdx + (e.key === 'ArrowDown' ? 1 : -1)));
      setHi(n);
      ref.current?.querySelector(`[data-i="${navigable[n]?.i}"]`)?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && showSearch) {
      e.preventDefault();
      const r = navigable[hiIdx];
      if (r) pick(r.it, r.i);
      else if (showNew) addNew();
    } else if (e.key === 'Escape') onClose?.();
  };

  if (!open) return null;
  const style: CSSProperties | undefined = anchor ? undefined : { position: 'static', width: 'fit-content' };
  const node = (
    <div ref={ref} data-v1={dataV1} className={clsx('popover ddm', className)} role="menu" style={style} onKeyDown={onKey}>
      {showSearch ? (
        <div className="ddm-s">
          <input
            ref={input}
            value={q}
            onChange={(e) => { setQ(e.target.value); setHi(0); }}
            placeholder={field ? `Search ${String(field).toLowerCase()}…` : 'Search…'}
            aria-label="Search options"
          />
        </div>
      ) : null}
      <div className="ddm-l">
        {visible.map(({ it, i, hide }) => {
          if (isGroup(it)) return hide ? null : <div key={i} className="ddm-g">{it.group}</div>;
          if (hide) return null;
          const o: DropdownOption = typeof it === 'string' ? { label: it } : it;
          const on = current === o.label;
          return (
            <button
              key={i}
              type="button"
              role="menuitem"
              data-i={i}
              className={clsx(on && 'on', o.danger && 'danger', o.disabled && 'dis', o.sub && 'ddm-2', marked === i && 'hi')}
              {...(o.disabled ? { 'aria-disabled': true, 'data-tip': o.tip } : null)}
              {...(o.help ? { 'data-h': o.help } : null)}
              onClick={() => pick(it, i)}
            >
              {o.svg ?? (o.icon ? <Icon name={o.icon} size={18} /> : null)}
              {o.sub
                ? <span className="flex-1 min-w-0 flex flex-col gap-0.5"><span className="truncate font-medium">{o.label}</span><span className="truncate text-xs text-grey-600 font-normal">{o.sub}</span></span>
                : <span className="flex-1 truncate">{o.label}</span>}
              {o.badge ? (
                <span className="pill !h-6 !px-2 !text-[11px] bg-green-100 text-green-700 shrink-0 inline-flex items-center gap-1">
                  <Icon name="v:tickCircle" size={12} color="var(--c-green-500)" />{o.badge}
                </span>
              ) : null}
              {on ? <span className="shrink-0 inline-flex"><Icon name="v:tickCircle" size={16} color="var(--c-primary-1000)" /></span> : null}
            </button>
          );
        })}
        <div className="ddm-none" hidden={!none}>{items.length ? 'No results' : empty || 'No options'}</div>
      </div>
      {showNew ? <button type="button" className="ddm-new" data-new onClick={addNew}><Icon name="v:plus" size={16} color="var(--c-primary-1000)" /><span className="truncate">Add <b>"{typed}"</b></span></button> : null}
    </div>
  );
  return anchor ? createPortal(node, document.body) : node;
}
