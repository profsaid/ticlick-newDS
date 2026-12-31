import { useState } from 'react';
import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Drawer } from '@/components/molecules/Drawer';
import { Popover } from '@/components/molecules/Popover';
import { ProgramChip } from '@/components/molecules/ProgramChip';

const matches = (list: string[], q: string) => list.filter((x) => x.toLowerCase().includes(q.trim().toLowerCase()));

/** The little "expand" arrows of the popover's "Open all programs" button (prototype `FEXP`). */
const Expand = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" /></svg>
);

export interface ProgramOptionCardProps {
  /** Program name. */
  label: string;
  /** This program is the chosen one. */
  selected?: boolean;
  /** Rows of the current table that belong to the program, shown on the right. */
  count?: number;
  onSelect?: () => void;
}

/** Prototype `psCard()` — one radio card: radio dot, program name, row count. */
export function ProgramOptionCard({ label, selected = false, count, onSelect }: ProgramOptionCardProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={clsx(
        'ps-card w-full min-h-11 px-3 py-2.5 rounded-xl border flex items-center gap-3 text-left text-sm',
        selected ? 'border-primary-1000 bg-primary-50 text-grey-1000 font-medium' : 'border-primary-200 text-grey-800 hover:bg-primary-50',
      )}
    >
      <span className={clsx('w-4 h-4 rounded-full border inline-flex items-center justify-center shrink-0', selected ? 'border-primary-1000' : 'border-grey-300')}>
        {selected ? <span className="w-2 h-2 rounded-full bg-primary-1000" /> : null}
      </span>
      <span className="flex-1 min-w-0 truncate">{label}</span>
      {count != null ? <span className="text-xs text-grey-500 shrink-0">{count}</span> : null}
    </button>
  );
}

const SearchBox = ({ value, onChange, height, autoFocus }: { value: string; onChange: (v: string) => void; height: string; autoFocus?: boolean }) => (
  <label className={clsx(height, 'flex-1 px-3 rounded-xl border border-primary-200 bg-app-input flex items-center gap-2 focus-within:border-primary-1000')}>
    <Icon name="v:search" size={18} color="var(--c-grey-600)" />
    {/* eslint-disable-next-line jsx-a11y/no-autofocus */}
    <input autoFocus={autoFocus} value={value} onChange={(e) => onChange(e.target.value)} placeholder="Search in programs" aria-label="Search in programs"
      className="flex-1 min-w-0 bg-transparent outline-none text-sm text-grey-900 placeholder:text-grey-500" style={{ outline: 'none', boxShadow: 'none' }} />
  </label>
);

const NoMatch = () => <div className="text-sm text-grey-500 text-center py-6">No programs match</div>;

export interface ProgramPopoverProps {
  programs: string[];
  /** Chosen program. */
  value: string;
  /** Rows per program, by name. */
  counts?: Record<string, number>;
  onPick?: (program: string) => void;
  /** "Open all programs" button. */
  onExpand?: () => void;
  /** The chip. Without it the panel is drawn in the flow (stories). */
  anchor?: HTMLElement | null;
  open?: boolean;
  onClose?: () => void;
  /** Initial search text (stories: the "No programs match" state). */
  defaultQuery?: string;
}

/** Prototype `progSwitch()` — the 340 px panel under the program chip: search, expand button, radio cards (max 320 px, scrolls). */
export function ProgramPopover({ programs, value, counts, onPick, onExpand, anchor, open = true, onClose, defaultQuery = '' }: ProgramPopoverProps) {
  const [q, setQ] = useState(defaultQuery);
  const list = matches(programs, q);
  return (
    <Popover width={340} anchor={anchor} open={open} onClose={onClose} className="!rounded-2xl !p-3" aria-label="Switch program">
      <div className="flex items-center gap-2">
        <SearchBox value={q} onChange={setQ} height="h-10" autoFocus={!!anchor} />
        <button type="button" className="iconbtn !w-10 !h-10 shrink-0" aria-label="Open all programs" data-tip="Expand" onClick={onExpand}><Expand /></button>
      </div>
      <div className="mt-3 flex flex-col gap-2 max-h-[320px] overflow-y-auto pr-1" role="radiogroup">
        {list.length ? list.map((p) => <ProgramOptionCard key={p} label={p} selected={p === value} count={counts?.[p]} onSelect={() => onPick?.(p)} />) : <NoMatch />}
      </div>
    </Popover>
  );
}

export interface ProgramDrawerProps {
  programs: string[];
  /** Chosen program when the drawer opens. */
  value: string;
  /** Default program when the drawer opens, `null` for none. */
  defaultProgram?: string | null;
  counts?: Record<string, number>;
  /** Apply: the chosen program and the default (`null` = none). */
  onApply?: (program: string, defaultProgram: string | null) => void;
  open?: boolean;
  onClose?: () => void;
  /** Draw inside the page (stories). */
  inline?: boolean;
}

/** Prototype `progDrawer()` — the "All Programs" drawer (480 px): search, a radio card per program with its Default toggle, Apply. */
export function ProgramDrawer({ programs, value, defaultProgram = null, counts, onApply, open = true, onClose, inline }: ProgramDrawerProps) {
  const [sel, setSel] = useState(value);
  const [def, setDef] = useState<string | null>(defaultProgram);
  const [q, setQ] = useState('');
  const list = matches(programs, q);
  return (
    <Drawer title="All Programs" width={480} open={open} onClose={onClose} inline={inline} bodyClassName="px-6 pt-5 pb-4"
      footer={<button type="button" className="btn btn-p w-full h-12" onClick={() => onApply?.(sel, def)}>Apply</button>}>
      <div className="flex"><SearchBox value={q} onChange={setQ} height="h-11" autoFocus={!inline} /></div>
      <div className="flex items-center justify-between mt-5 mb-3 text-sm font-medium text-grey-900"><span>Program Name</span><span>Default</span></div>
      <div className="flex flex-col gap-3" role="radiogroup">
        {list.length ? list.map((p) => {
          const on = def === p;
          return (
            <div key={p} className="flex items-center gap-3">
              <ProgramOptionCard label={p} selected={p === sel} count={counts?.[p]} onSelect={() => setSel(p)} />
              <button type="button" aria-pressed={on} aria-label={on ? 'Default program' : `Set ${p} as default`} data-tip={on ? 'Default program' : 'Set as default'} onClick={() => setDef(on ? null : p)}
                className={clsx('w-11 h-11 rounded-xl border shrink-0 inline-flex items-center justify-center', on ? 'border-primary-1000 bg-primary-1000 text-white' : 'border-primary-200 text-primary-1000 hover:bg-primary-50')}>
                <Icon name={on ? 'vx:tick-square' : 'vx:clock'} size={20} />
              </button>
            </div>
          );
        }) : <NoMatch />}
      </div>
    </Drawer>
  );
}

export interface ProgramSwitcherProps {
  /** Every program of the module (Cultural Exchange: the 10 programs; Study Abroad adds `All programs`). */
  programs: string[];
  /** Chosen program. */
  value: string;
  onChange: (program: string) => void;
  /** Rows per program for the table on the page; the chip shows the chosen one's. */
  counts?: Record<string, number>;
  /** Rows per program in the two panels, when they count another table than the chip. */
  menuCounts?: Record<string, number>;
  /** Program the page opens with, `null` for none. */
  defaultProgram?: string | null;
  onDefaultChange?: (program: string | null) => void;
  /** After Apply in the drawer: the prototype's toast text. */
  onApplied?: (message: string) => void;
  /** Tooltip / extra classes of the chip. */
  className?: string;
}

/** The program chip with its two panels (prototype `tbChip` + `progSwitch` + `progDrawer`): the chip opens the popover, the popover's expand button opens the "All Programs" drawer. */
export function ProgramSwitcher({ programs, value, onChange, counts, menuCounts, defaultProgram = null, onDefaultChange, onApplied, className }: ProgramSwitcherProps): ReactNode {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [pop, setPop] = useState(false);
  const [drawer, setDrawer] = useState(false);
  return (
    <>
      <ProgramChip variant="toolbar" label={value} count={counts?.[value]} open={pop} className={className}
        onClick={(e) => { setAnchor(e.currentTarget); setPop(!pop); }} />
      {pop ? (
        <ProgramPopover programs={programs} value={value} counts={menuCounts ?? counts} anchor={anchor}
          onClose={() => { setPop(false); anchor?.focus(); }}
          onPick={(p) => { setPop(false); onChange(p); }}
          onExpand={() => { setPop(false); setDrawer(true); }} />
      ) : null}
      {drawer ? (
        <ProgramDrawer programs={programs} value={value} defaultProgram={defaultProgram} counts={menuCounts ?? counts} onClose={() => setDrawer(false)}
          onApply={(p, d) => {
            setDrawer(false);
            onDefaultChange?.(d);
            onChange(p);
            onApplied?.(d ? `${d} is your default program` : 'Program applied');
          }} />
      ) : null}
    </>
  );
}
