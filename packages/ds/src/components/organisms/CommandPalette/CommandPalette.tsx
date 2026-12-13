import { useState } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Avatar } from '@/components/atoms/Avatar';
import { Kbd } from '@/components/atoms/Kbd';
import { inlineOverlay } from '@/components/molecules/Modal';

export interface CommandPage {
  /** `Module › Page` label. */
  label: string;
  /** Route to go to. */
  href: string;
  /** Module icon (`tc:` name). */
  icon?: string;
}
export interface CommandPerson {
  id: string;
  name: string;
  /** Program (participants) or lead code (leads), right-aligned grey. */
  sub: string;
}

export interface CommandPaletteProps {
  /** Pages searched by label (shown even with an empty query, 8 at most). */
  pages: CommandPage[];
  /** Participants (only searched when a query is typed, 5 at most). */
  participants?: CommandPerson[];
  /** Leads (only searched when a query is typed, 5 at most). */
  leads?: CommandPerson[];
  /** Query text (controlled). Omit for an uncontrolled field. */
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (q: string) => void;
  /** A page, participant or lead picked. */
  onPick?: (kind: 'page' | 'participant' | 'lead', target: string) => void;
  /** Esc or backdrop pressed. */
  onClose?: () => void;
  /** Draw as a block in the page instead of covering the window (stories). */
  inline?: boolean;
  /** Height of the inline backdrop. */
  inlineHeight?: number;
}

/** Search palette (`openCmdk`, ⌘K): pages, participants and leads filtered by the query; "No results" state. */
export function CommandPalette({ pages, participants = [], leads = [], query, defaultQuery = '', onQueryChange, onPick, onClose, inline, inlineHeight = 520 }: CommandPaletteProps) {
  const [inner, setInner] = useState(defaultQuery);
  const q = query ?? inner;
  const v = q.trim().toLowerCase();
  const P = pages.filter((p) => !v || p.label.toLowerCase().includes(v)).slice(0, 8);
  const X = v ? participants.filter((r) => r.name.toLowerCase().includes(v)).slice(0, 5) : [];
  const L = v ? leads.filter((r) => r.name.toLowerCase().includes(v)).slice(0, 5) : [];
  const item = (icon: React.ReactNode, label: string, sub: string | undefined, key: string, onClick: () => void) => (
    <button key={key} type="button" className="w-full h-11 px-2 rounded-lg flex items-center gap-3 text-left hover:bg-primary-50 focus:bg-primary-50 outline-none" onClick={onClick}>
      {icon}
      <span className="flex-1 min-w-0 truncate text-sm text-grey-1000">{label}</span>
      {sub ? <span className="text-xs text-grey-500">{sub}</span> : null}
    </button>
  );
  const sec = (title: string, items: React.ReactNode[]) => items.length ? (
    <>
      <div className="px-2 pt-2 pb-1 text-xs font-semibold text-grey-500 uppercase tracking-wide">{title}</div>
      {items}
    </>
  ) : null;
  const any = P.length + X.length + L.length > 0;
  return (
    <div className={clsx('overlay', '!items-start !pt-24')} style={inline ? { ...inlineOverlay(inlineHeight), alignItems: 'flex-start' } : undefined} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <div className="bg-white rounded-2xl w-[600px] max-w-[calc(100vw-32px)] shadow-xl overflow-hidden" role="dialog" aria-modal="true" aria-label="Search">
        <div className="h-14 px-4 flex items-center gap-3 border-b border-primary-200">
          <Icon name="vx:search-normal" size={20} color="var(--c-grey-600)" />
          <input
            autoFocus={!inline}
            value={q}
            onChange={(e) => { setInner(e.target.value); onQueryChange?.(e.target.value); }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose?.();
              /* prototype `openCmdk`: Enter opens the first result, ↓ moves into the list */
              const first = (e.currentTarget.closest('[role=dialog]') ?? document).querySelector<HTMLButtonElement>('.max-h-\\[420px\\] button');
              if (e.key === 'Enter') { e.preventDefault(); first?.click(); }
              if (e.key === 'ArrowDown') { e.preventDefault(); first?.focus(); }
            }}
            style={{ outline: 'none', boxShadow: 'none' }}
            className="flex-1 bg-transparent border-0 p-0 text-base text-grey-1000 placeholder-grey-500 focus:ring-0 outline-none"
            placeholder="Search pages, participants, leads…"
            aria-label="Search"
          />
          <Kbd variant="plain">Esc</Kbd>
        </div>
        <div className="max-h-[420px] overflow-y-auto p-2">
          {any ? (
            <>
              {sec('Pages', P.map((p) => item(<span className="w-7 h-7 rounded-lg bg-primary-50 text-primary-1000 inline-flex items-center justify-center"><Icon name={p.icon ?? 'v:category'} size={16} /></span>, p.label, undefined, `p-${p.href}-${p.label}`, () => onPick?.('page', p.href))))}
              {sec('Participants', X.map((r) => item(<Avatar name={r.name} size={28} />, r.name, r.sub, `x-${r.id}`, () => onPick?.('participant', r.id))))}
              {sec('Leads', L.map((r) => item(<Avatar name={r.name} size={28} />, r.name, r.sub, `l-${r.id}`, () => onPick?.('lead', r.id))))}
            </>
          ) : (
            <div className="py-10 text-center text-sm text-grey-600">No results for “{q}”</div>
          )}
        </div>
      </div>
    </div>
  );
}
