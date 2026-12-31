import { useState } from 'react';
import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { OptionList } from '@/components/molecules/OptionList';
import { Popover } from '@/components/molecules/Popover';
import { fcFmtDate } from '@/components/molecules/EditableField';
import { RankTag } from '@/components/atoms/RankTag';
import { DATE_MODES, DATE_PRESETS } from '@/components/molecules/NotesCountFilter';

/** A field of the Filter panel. */
export interface FilterField {
  /** Id passed to the handlers. `chips` = the quick-filter chips at the top of the panel (values are the chips). */
  id: string;
  /** Label above the field. */
  label: string;
  /** `multi` (default) = checkbox list · `radio` = one of a few values (Show) · `date` = Today / Yesterday and a date picker (Note created date) · `dq` = date presets, modes and a date picker (column dates) · `dup` = checkbox list where some values exclude each other (Duplicates). */
  type?: 'multi' | 'radio' | 'date' | 'dq' | 'dup';
  /** The values to choose from. */
  values?: string[];
  /** `multi` / `dup` / `chips`: the chosen values. */
  selected?: string[];
  /** `radio` / `date` / `dq`: the current value (`''` = none). */
  current?: string;
  /** Greyed and not openable; `hint` says why. */
  disabled?: boolean;
  /** Small line under a disabled field ("Select a program first"). */
  hint?: string;
  /** `dq`: add the "No date" row. */
  none?: boolean;
  /** `dup`: value → the value it cannot be combined with. */
  excludes?: Record<string, string>;
}

/** Text of a date value in the field button (`today`, `eq:2026-11-28`…), as the column filter writes it. */
const dqText = (t: string): string => {
  if (!t) return '';
  if (t === 'none') return 'No date';
  const p = DATE_PRESETS.find((x) => x[0] === t);
  if (p) return p[1];
  const [m, d] = t.split(':');
  return ({ eq: 'On ', lt: 'Before ', gt: 'After ' } as Record<string, string>)[m] + fcFmtDate(d);
};
const isoAdd = (base: string, n: number) => {
  const d = new Date(`${base}T00:00`);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const todayIso = () => isoAdd(new Date().toISOString().slice(0, 10), 0);

const Tk = <Icon name="v:tickCircle" size={16} color="var(--c-primary-1000)" />;
const DATE_INPUT = 'w-full h-9 rounded-lg border border-primary-200 bg-[var(--c-app-input)] px-2.5 text-[13px] text-grey-900 focus:border-primary-1000 focus:ring-0';

export interface FilterBodyProps {
  /** The fields, in order (Assignee first). */
  fields: FilterField[];
  /** The field whose menu is open. Omit for local state. */
  openField?: string | null;
  onOpenFieldChange?: (id: string | null) => void;
  /** A value was ticked / unticked in a `multi` or `dup` field, or a quick chip was pressed. */
  onToggle?: (fieldId: string, value: string) => void;
  /** Select all in a `multi` field. */
  onSelectAll?: (fieldId: string) => void;
  /** Clear Selection in a field. */
  onClearField?: (fieldId: string) => void;
  /** A `radio` value was picked, or a `date` / `dq` value was set (`''` = cleared). */
  onValue?: (fieldId: string, value: string) => void;
  /** Today (`YYYY-MM-DD`) for the `date` field's Today / Yesterday. */
  today?: string;
  /** Draws an option of a `multi` field (the Ranks field draws rank tags). Default: the text. */
  renderOption?: (fieldId: string, value: string) => ReactNode;
}

/** The fields of the Filter panel (prototype `filterBody`): quick chips, then a labelled select button per field whose menu opens under it. */
export function FilterBody({ fields, openField, onOpenFieldChange, onToggle, onSelectAll, onClearField, onValue, today, renderOption }: FilterBodyProps) {
  const [openLocal, setOpenLocal] = useState<string | null>(null);
  const [mode, setMode] = useState<string | null>(null);
  const open = openField === undefined ? openLocal : openField;
  const setOpen = (id: string | null) => { setOpenLocal(id); onOpenFieldChange?.(id); };
  const T = today ?? todayIso();
  const qf = fields.find((f) => f.id === 'chips');
  const rest = fields.filter((f) => f.id !== 'chips');
  const rankView = (id: string, v: string) => (renderOption ? renderOption(id, v) : (/rank$/.test(id) && ['Hot', 'Warm', 'Cold'].includes(v) ? <RankTag value={v as 'Hot'} /> : <span className="truncate">{v === '__none' ? 'None' : v}</span>));
  return (
    <div data-v1="" style={{ display: 'contents' }}>
      {qf ? (
        <div className="mb-5">
          <div className="ff-lbl">{qf.label}</div>
          <div className="flex flex-wrap gap-2">
            {(qf.values ?? []).map((v) => {
              const on = (qf.selected ?? []).includes(v);
              return <button key={v} type="button" className={clsx('ff-chip', on && 'on')} aria-pressed={on} onClick={() => onToggle?.(qf.id, v)}>{on ? <Icon name="v:tickCircle" size={14} color="var(--c-primary-1000)" /> : null}{v}</button>;
            })}
          </div>
        </div>
      ) : null}
      {rest.length ? rest.map((f) => {
        const isOpen = open === f.id && !f.disabled;
        const type = f.type ?? 'multi';
        const radio = type === 'radio';
        const dq = type === 'dq';
        const dup = type === 'dup';
        const date = type === 'date' || dq;
        const sel = f.selected ?? [];
        const cur = f.current ?? '';
        let sum = '';
        if (radio) sum = cur;
        else if (dq) sum = dqText(cur);
        else if (date) sum = cur ? fcFmtDate(cur) : '';
        else if (sel.length) { const v = sel.map((x) => (x === '__none' ? 'None' : x)); sum = v[0] + (v.length > 1 ? ` +${v.length - 1}` : ''); }
        let menu: ReactNode = null;
        if (isOpen) {
          const clr = (date && cur) || (!radio && !date && sel.length);
          if (radio) {
            menu = (
              <div className="ff-menu" role="listbox" aria-multiselectable={false}>
                <div className="ff-list">
                  {(f.values ?? []).map((v) => (
                    <button key={v} type="button" className={clsx('opt', cur === v && 'on')} role="option" aria-selected={cur === v} onClick={() => { onValue?.(f.id, v); setOpen(null); }}>
                      <span className="flex-1 text-left truncate">{v}</span>{cur === v ? Tk : null}
                    </button>
                  ))}
                </div>
              </div>
            );
          } else if (dq) {
            menu = (
              <div className="ff-menu" role="listbox" aria-multiselectable={false}>
                <div className="ff-list">
                  {DATE_PRESETS.map(([t, l]) => (
                    <button key={t} type="button" className={clsx('opt', cur === t && 'on')} role="option" aria-selected={cur === t} onClick={() => { onValue?.(f.id, t); setOpen(null); setMode(null); }}>
                      <span className="flex-1 text-left">{l}</span>{cur === t ? Tk : null}
                    </button>
                  ))}
                  {DATE_MODES.map(([m, l]) => {
                    const on = cur.startsWith(`${m}:`);
                    const op = on || mode === `${f.id}|${m}`;
                    return (
                      <div key={m}>
                        <button type="button" className={clsx('opt', on && 'on')} aria-expanded={op} onClick={() => setMode(mode === `${f.id}|${m}` ? null : `${f.id}|${m}`)}>
                          <span className="flex-1 text-left">{l}{on ? <> · <span className="text-grey-600">{fcFmtDate(cur.split(':')[1])}</span></> : null}</span>
                          <span className="inline-flex text-grey-600"><Icon name="vx:calendar" size={16} /></span>
                        </button>
                        {op ? <div className="px-2.5 pb-2"><input type="date" className={DATE_INPUT} aria-label={l} value={on ? cur.split(':')[1] : ''} onChange={(e) => { if (e.target.value) { onValue?.(f.id, `${m}:${e.target.value}`); setOpen(null); setMode(null); } }} /></div> : null}
                      </div>
                    );
                  })}
                  {f.none ? (
                    <button type="button" className={clsx('opt', cur === 'none' && 'on')} role="option" aria-selected={cur === 'none'} onClick={() => { onValue?.(f.id, 'none'); setOpen(null); }}>
                      <span className="flex-1 text-left">No date</span>{cur === 'none' ? Tk : null}
                    </button>
                  ) : null}
                </div>
                {clr ? <div className="ff-foot"><button type="button" onClick={() => { onClearField?.(f.id); setOpen(null); }}>Clear Selection</button></div> : null}
              </div>
            );
          } else if (date) {
            menu = (
              <div className="ff-menu" role="listbox" aria-multiselectable={false}>
                <div className="ff-list">
                  {[['Today', T], ['Yesterday', isoAdd(T, -1)]].map(([l, d]) => (
                    <button key={l} type="button" className={clsx('opt', cur === d && 'on')} role="option" aria-selected={cur === d} onClick={() => { onValue?.(f.id, d); setOpen(null); }}>
                      <span className="flex-1 text-left">{l}</span><span className="text-xs text-grey-500">{fcFmtDate(d)}</span>{cur === d ? Tk : null}
                    </button>
                  ))}
                  <div className="px-2.5 pt-1 pb-2">
                    <div className="text-xs text-grey-600 mb-1">Pick a date</div>
                    <input type="date" className={DATE_INPUT} aria-label={f.label} value={cur} onChange={(e) => { onValue?.(f.id, e.target.value); setOpen(null); }} />
                  </div>
                </div>
                {clr ? <div className="ff-foot"><button type="button" onClick={() => { onClearField?.(f.id); setOpen(null); }}>Clear Selection</button></div> : null}
              </div>
            );
          } else if (dup) {
            menu = (
              <div className="ff-menu" role="listbox" aria-multiselectable>
                <div className="ff-list">
                  {(f.values ?? []).map((v) => {
                    const on = sel.includes(v);
                    const off = !on && !!f.excludes && sel.includes(f.excludes[v]);
                    return (
                      <label key={v} className={clsx('opt', on && 'on', off && 'opacity-50 cursor-not-allowed')} {...(off ? { 'data-tip': `Can’t combine with “${f.excludes?.[v]}”` } : {})}>
                        <input type="checkbox" className="sr-only" checked={on} disabled={off} onChange={() => onToggle?.(f.id, v)} />
                        <span className={clsx('ff-ck', on && 'on')} aria-hidden="true">{on ? '✓' : ''}</span><span className="truncate">{v}</span>
                      </label>
                    );
                  })}
                </div>
                {clr ? <div className="ff-foot"><button type="button" onClick={() => { onClearField?.(f.id); setOpen(null); }}>Clear Selection</button></div> : null}
              </div>
            );
          } else {
            menu = (
              <OptionList
                variant="filter" multi search="auto" searchPlaceholder={`Search ${f.label.toLowerCase()}…`} searchLabel={`Search ${f.label}`} autoFocus
                options={(f.values ?? []).map((v) => ({ value: v, content: rankView(f.id, v) }))} selected={sel}
                onPick={(v) => onToggle?.(f.id, v)} onSelectAll={() => onSelectAll?.(f.id)} onClear={() => { onClearField?.(f.id); setOpen(null); }}
              />
            );
          }
        }
        const set = !!sum && !(radio && cur === 'Active only');
        return (
          <div key={f.id} className={clsx('ff', isOpen && 'open')}>
            <div className="ff-lbl">{f.label}</div>
            <button type="button" className={clsx('ff-btn', isOpen && 'on', set && 'set')} aria-expanded={isOpen} aria-haspopup="listbox" disabled={f.disabled} aria-disabled={f.disabled ? true : undefined} onClick={() => setOpen(open === f.id ? null : f.id)}>
              <span className="flex-1 min-w-0 truncate text-left">{sum || <span className="text-grey-500">Select</span>}</span>
              {!radio && !date && sel.length > 1 ? <span className="ff-n">{sel.length}</span> : null}
              <span className="ff-chev" style={{ transform: `rotate(${isOpen ? 180 : 0}deg)` }}><Icon name="v:chevD" size={16} /></span>
            </button>
            {f.disabled && f.hint ? <div className="text-xs text-grey-500 mt-1">{f.hint}</div> : null}
            {menu}
          </div>
        );
      }) : <div className="py-6 text-sm text-grey-500 text-center">No filters for this table.</div>}
    </div>
  );
}

const EXPAND = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" /></svg>
);
const COLLAPSE = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7" /></svg>
);

interface HeadProps { count: number; expanded?: boolean; onExpand?: () => void; onCollapse?: () => void; onClose?: () => void }
/** Header of the panel: "Filter", the count, expand / collapse and close (prototype `fHead`). */
export function FilterHeader({ count, expanded, onExpand, onCollapse, onClose }: HeadProps) {
  return (
    <div data-v1="" className="ff-head">
      <span className="text-base font-semibold text-grey-1000">Filter</span>
      {count ? <span className="tab-n ml-1.5">{count}</span> : null}
      <span className="ml-auto flex items-center gap-1">
        {expanded
          ? <button type="button" className="iconbtn !w-8 !h-8 !rounded-lg" aria-label="Back to the small panel" title="Collapse" onClick={onCollapse}>{COLLAPSE}</button>
          : <button type="button" className="iconbtn !w-8 !h-8 !rounded-lg" aria-label="Open filters in a side panel" title="Expand" onClick={onExpand}>{EXPAND}</button>}
        <button type="button" className="iconbtn !w-8 !h-8 !rounded-lg" aria-label="Close filters" onClick={onClose}><Icon name="v:x" size={16} /></button>
      </span>
    </div>
  );
}

interface FootProps { count: number; onCreateView?: () => void; onClearAll?: () => void }
/** Footer: Create View and Clear Filter, both off while no filter is set (prototype `filterFoot`). */
export function FilterFooter({ count, onCreateView, onClearAll }: FootProps) {
  const n = count > 0;
  return (
    <div data-v1="" className="grid grid-cols-2 gap-3">
      <button type="button" className={clsx('h-11 rounded-xl text-sm font-semibold', n ? 'bg-primary-1000 text-white hover:bg-primary-900' : 'bg-grey-100 text-grey-400 cursor-not-allowed')} disabled={!n} aria-disabled={!n ? true : undefined} onClick={onCreateView}>Create View</button>
      <button type="button" className={clsx('h-11 rounded-xl border text-sm font-semibold', n ? 'border-primary-1000 text-primary-1000 hover:bg-primary-50' : 'border-grey-200 text-grey-400 cursor-not-allowed')} disabled={!n} aria-disabled={!n ? true : undefined} onClick={onClearAll}>Clear Filter</button>
    </div>
  );
}

export interface FilterPanelProps extends Omit<FilterBodyProps, never> {
  /** `popover` = the 400 px panel under the Filter button · `drawer` = the expanded 440 px side panel. */
  variant?: 'popover' | 'drawer';
  /** How many filters are set (the count beside the title; enables Create View / Clear Filter). */
  count?: number;
  /** The Filter button. The popover opens under it and sets its `aria-expanded`. Without it the panel is drawn in the flow (docs). */
  anchor?: HTMLElement | null;
  /** Expand to the drawer. */
  onExpand?: () => void;
  /** Back to the popover. */
  onCollapse?: () => void;
  /** Close (x, Esc, press outside). */
  onClose?: () => void;
  /** Create View pressed. */
  onCreateView?: () => void;
  /** Clear Filter pressed. */
  onClearAll?: () => void;
  /** `drawer`: draw inside the page instead of fixed to the window (stories). */
  inline?: boolean;
  /** `drawer` + `inline`: height of the stage. Default 640. */
  inlineHeight?: number;
}

/** The Filter panel (frozen v1.0.0, prototype `filterPanel` / `filterModal`): a popover under the Filter button and an expanded drawer. Header with the count, the fields (Assignee first), footer with Create View and Clear Filter. */
export function FilterPanel({ variant = 'popover', count = 0, anchor, onExpand, onCollapse, onClose, onCreateView, onClearAll, inline, inlineHeight = 640, ...body }: FilterPanelProps) {
  if (variant === 'drawer') {
    return (
      <div
        data-v1="" className="overlay fdrawer !items-stretch !justify-end !p-0" data-fmodal=""
        style={inline ? { position: 'relative', inset: 'auto', zIndex: 0, height: inlineHeight, overflow: 'hidden' } : undefined}
        onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
        onKeyDown={(e) => { if (e.key === 'Escape') onClose?.(); }}
      >
        <aside className="w-[440px] max-w-full h-full bg-white flex flex-col shadow-2xl col-drawer" role="dialog" aria-modal="true" aria-label="Filter">
          <div className="shrink-0 px-6 pt-5 pb-3 border-b border-primary-100"><FilterHeader count={count} expanded onCollapse={onCollapse} onClose={onClose} /></div>
          <div className="flex-1 min-h-0 overflow-y-auto px-6 pt-5" data-fb=""><FilterBody {...body} /></div>
          <div className="p-6 pt-3 border-t border-primary-100"><FilterFooter count={count} onCreateView={onCreateView} onClearAll={onClearAll} /></div>
        </aside>
      </div>
    );
  }
  return (
    <Popover data-v1="" width={400} maxHeight="min(640px,calc(100vh - 140px))" aria-label="Filters" anchor={anchor} shiftLeft={240} onClose={onClose}
      header={<FilterHeader count={count} onExpand={onExpand} onClose={onClose} />}
      footer={<FilterFooter count={count} onCreateView={onCreateView} onClearAll={onClearAll} />}
    >
      <FilterBody {...body} />
    </Popover>
  );
}

