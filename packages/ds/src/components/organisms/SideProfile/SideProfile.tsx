import { useEffect, useRef, useState } from 'react';
import type { DragEvent, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Avatar } from '@/components/atoms/Avatar';
import { Icon } from '@/components/atoms/Icon';
import { Tooltip } from '@/components/atoms/Tooltip';
import { usePopupGate } from '@/components/molecules/Modal/popupGate';
import { IconButton } from '@/components/atoms/IconButton';
import { RankTag } from '@/components/atoms/RankTag';
import { AssigneeDropdown } from '@/components/molecules/AssigneeDropdown';
import { CopyText } from '@/components/molecules/CopyText';
import { EditableField, NEU } from '@/components/molecules/EditableField';
import { EmptyState } from '@/components/molecules/EmptyState';
import { LeadStatusRankRow } from '@/components/molecules/LeadStatusRankRow';
import { ParticipantStatusTag } from '@/components/molecules/ParticipantStatusTag';
import type { ExitRecord, ProgramStatus } from '@/components/molecules/ParticipantStatusTag';
import { ProgramTags } from '@/components/molecules/ProgramTags';
import type { ProgramTagItem } from '@/components/molecules/ProgramTags';
import { SideProfileCard } from './SideProfileCard';

/** One card of the panel: its name, the count shown beside the title and its body. */
export interface SideProfileCardSpec {
  /** Card title and id (`Main Info`, `Application`, `Notes & Tasks` …). */
  name: string;
  /** Count next to the title (`PVC[name]`): Documents, Placements, Programs Interested … */
  count?: number;
  /** Body (`pvSec`): build it with `PvRow`, `PvField`, `PvBar` … and the molecules. */
  body: ReactNode;
  /** No "Open ›" (the stage cards of a Study Abroad application). */
  plain?: boolean;
  /** Extra classes of the card (its border: current stage, Exit). */
  className?: string;
}

/** Expand icon (`PV_X`). */
export const ExpandIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" /></svg>
);
/** Message icon of "Send message" (`CH_ICO.msg`). */
export const MessageIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M8.5 19H8c-4 0-6-1-6-6V8c0-4 2-6 6-6h8c4 0 6 2 6 6v5c0 4-2 6-6 6h-.5c-.31 0-.61.15-.8.4l-1.5 2c-.66.88-1.74.88-2.4 0l-1.5-2c-.16-.22-.53-.4-.8-.4z" /><path d="M15.996 11h.01M11.995 11h.01M7.995 11h.01" />
  </svg>
);

/** The panel's keys (prototype `pv` keydown): Esc closes it, ← / → show the previous / next record. Not while a popup or drawer form is open. */
function usePanelKeys(enabled: boolean, onClose?: () => void, onNav?: (delta: -1 | 1) => void) {
  const last = useRef({ onClose, onNav });
  last.current = { onClose, onNav };
  useEffect(() => {
    if (!enabled) return;
    let popup = false; /* read before the popup's own Esc takes it away */
    const before = () => { popup = !!document.querySelector('.modal'); };
    const key = (e: KeyboardEvent) => {
      if (popup) return;
      if (e.key === 'Escape' && !e.defaultPrevented) last.current.onClose?.();
      if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !(e.target as Element).closest?.('input,textarea')) last.current.onNav?.(e.key === 'ArrowRight' ? 1 : -1);
    };
    window.addEventListener('keydown', before, true); window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', before, true); window.removeEventListener('keydown', key); };
  }, [enabled]);
}

export interface SideProfileProps {
  /** Lead or participant: sets the header line, the info grid and the actions row. */
  kind: 'lead' | 'participant' | 'application';
  /** Person name. */
  name: string;
  /** Record code (`#9847327`). */
  code?: string;
  /** E-mail. */
  email?: string;
  /** Phone as shown (`+20 1001234834`). */
  phone?: string;
  /** Assigned employee; empty shows "Unassigned". */
  assigned?: string | null;
  /** Lead: "Source" value. */
  source?: string;
  /** Application (a Study Abroad school application, prototype kind `sch`): the school, shown under the code. */
  school?: string;
  /** Application: "Major" value. */
  major?: string;
  /** Participant: "Partner" value. */
  partner?: string;
  /** Participant: status in this program, drawn beside the name as the status tag (`pstTag`, v1.1.0). Default `Active`. */
  status?: ProgramStatus;
  /** Participant: hide the status tag (the application drawer — prototype kind `app` — has none). */
  statusHidden?: boolean;
  /** Participant: the exit record (Exited shows `· <reason>` in the tag). */
  exit?: ExitRecord | null;
  /** Participant: archived record (archive mark in the tag). */
  archived?: boolean;
  /** Participant: drawn right after the status tag (the refund state of an exited student). */
  statusExtra?: ReactNode;
  /** Participant: a withdrawal request is waiting (amber dot on the Active tag). The request card itself is inside the status menu (`ParticipantStatusMenu`). */
  withdrawalRequested?: boolean;
  /** Participant: the status menu is open (tag `aria-expanded`). */
  statusMenuOpen?: boolean;
  /** Participant: the status tag was pressed. Open `ParticipantStatusMenu` with the tag (`event.currentTarget`) as `anchor`. */
  onOpenStatusMenu?: (anchor: HTMLButtonElement) => void;
  /** Lead: Status and Rank in the header (editable cells). */
  lead?: { status: string; rank: string };
  /** Participant: program name and current stage in the header line. The stage is read-only ("Current stage <stage>"; it changes in the Stages section). The program name is hidden when the program tags show (`programs`). */
  participant?: { program: string; stage: string; /** @deprecated v1.1.0: the stage is always read-only. Ignored. */ stageEditable?: boolean };
  /** Study Abroad student: the major of each school application as a pill (tooltip: the school) in place of the program line (`uaOf`). */
  schools?: { major: string; school: string }[];
  /** Study Abroad student: the "Going to …" / "2 offers · 3 schools" line under the pills (`uaSum`). `cls` = colour class (`text-green-700`). */
  schoolsSummary?: { text: string; cls: string };
  /** Participant that came from a lead: the lead Status • Rank row under the program line (`pvLeadOf`). */
  leadOf?: { status: string; rank: string };
  /** Enrolled programs: program tags at the top (`pvTabs`). */
  programs?: ProgramTagItem[];
  /** How many program tags show before "+n more". */
  programsMax?: number;
  /** "Lead" tag before the program tags (13 Dec: every lead, and every participant who has a lead). `selected` while the lead view is shown. */
  leadTag?: { selected: boolean; onSelect?: () => void };
  /** Id of the chosen program tag. */
  currentProgramId?: string;
  /** 1-based position in the list ("3 of 1,385"). */
  position: number;
  /** Size of the list. */
  total: number;
  /** Lead: number of programs the lead is enrolled in (`Enroll · in 2 programs`). */
  enrolledPrograms?: number;
  /** The chat panel is open for this record (`aria-pressed` on Send message). */
  chatOpen?: boolean;
  /** Cards in the chosen order. Order and visibility are kept inside unless `order` / `hidden` are given. */
  cards: SideProfileCardSpec[];
  /** Controlled card order (names). */
  order?: string[];
  /** Controlled hidden cards (names). */
  hidden?: string[];
  /** Settings mode (drag to reorder, eye to hide). Uncontrolled when omitted. */
  setup?: boolean;
  /** Draw in the page flow with this height instead of fixed to the right edge of the window (stories, docs). */
  inlineHeight?: number;
  /** Previous / next record (-1 / 1). */
  onNav?: (delta: -1 | 1) => void;
  /** Settings icon or Done pressed. */
  onSetupChange?: (setup: boolean) => void;
  /** The order changed (drag or arrow keys). */
  onOrderChange?: (order: string[]) => void;
  /** A card was hidden or shown. */
  onHiddenChange?: (hidden: string[]) => void;
  /** "Open full profile" / expand pressed. */
  onOpenFull?: () => void;
  /** Close pressed. */
  onClose?: () => void;
  /** "Open ›" or an empty card's add action pressed (card name). */
  onOpenCard?: (name: string) => void;
  /** Send message pressed. */
  onSendMessage?: () => void;
  /** Enroll pressed: the button, to anchor the program menu to. */
  onEnroll?: (anchor: HTMLElement) => void;
  /** A program tag was chosen. */
  onProgramSelect?: (id: string) => void;
  /** Assigned to changed. */
  onAssignedChange?: (value: string | null) => void;
  /** The lead Status / Rank cell was pressed (editor opens in the host). */
  onOpenLeadField?: (field: 'status' | 'rank', cell: HTMLDivElement) => void;
  /** @deprecated v1.1.0: the stage is read-only. Never called. */
  onOpenStage?: (cell: HTMLDivElement) => void;
  /** Copy toast: text and label of a copied value. */
  onCopy?: (text: string, label: string) => void;
  /** Lead view only (13 Dec): hovering the name shows a pencil; click or Enter opens one full-name field. Enter / click outside saves (gets the trimmed name; never empty, never unchanged), Esc cancels. */
  onRename?: (name: string) => void;
  /** Shown right under the header card (prototype `wdBanSide`: the withdrawal request banner, `WithdrawalBanner side`). */
  banner?: ReactNode;
  /** Study Abroad application: the header line in place of "Current stage <stage>" ("Left at …", "Joined …"). */
  stageLine?: { label: string; value: string };
  /** Participant kind: a full-width "Major" row in place of "Partner" (Study Abroad application). */
  wideMajor?: string;
  /** Stays at the bottom of the panel, under the scrolling cards (Review / Reject / Approve). */
  footer?: ReactNode;
}

/**
 * The side profile (prototype `pvHtml`, re-locked at v1.1.0): a 480 px panel at the right edge with prev / next, settings, expand and close,
 * the program tags (2+ programs), a header card (name with copy, code, Status • Rank or program • stage, e-mail, phone, Assigned to, Source / Partner,
 * Send message · Open full profile · Enroll) and the summary cards, each with a count, "Open ›" and an add action when empty.
 * Settings mode: drag the cards or use the arrow keys to reorder, the eye shows or hides them.
 */
const WithExtra = ({ extra, children }: { extra?: ReactNode; children: ReactNode }) => (extra ? <span className="inline-flex items-center gap-1.5 max-w-full">{children} {extra}</span> : <>{children}</>);

export function SideProfile({
  kind, name, code, email, phone, assigned, source, school, major, partner, status, statusHidden, statusExtra, schools, schoolsSummary, exit, archived, withdrawalRequested, statusMenuOpen, onOpenStatusMenu, lead, participant, leadOf, programs, programsMax, currentProgramId, position, total, enrolledPrograms, chatOpen,
  cards, order: orderProp, hidden: hiddenProp, setup: setupProp, inlineHeight, onNav, onSetupChange, onOrderChange, onHiddenChange, onOpenFull, onClose, onOpenCard, onSendMessage, onEnroll,
  onProgramSelect, onAssignedChange, onOpenLeadField, onCopy, banner, leadTag, onRename, stageLine, wideMajor, footer,
}: SideProfileProps) {
  /* 15 Dec: a popup closes the side profile (slides out); Cancel brings it back as it was, a save leaves it closed */
  const popupHidden = usePopupGate(onClose, !inlineHeight);
  usePanelKeys(!inlineHeight, onClose, onNav);
  const [orderIn, setOrderIn] = useState<string[]>(cards.map((c) => c.name));
  const [hiddenIn, setHiddenIn] = useState<string[]>([]);
  const [setupIn, setSetupIn] = useState(false);
  const [drag, setDrag] = useState<{ from: string | null; over: string | null; after: boolean }>({ from: null, over: null, after: false });
  const order = orderProp ?? orderIn;
  const hidden = hiddenProp ?? hiddenIn;
  const setup = setupProp ?? setupIn;
  const setSetup = (v: boolean) => { setSetupIn(v); onSetupChange?.(v); };
  const setOrder = (o: string[]) => { setOrderIn(o); onOrderChange?.(o); };
  const toggleHidden = (n: string) => { const h = hidden.includes(n) ? hidden.filter((x) => x !== n) : [...hidden, n]; setHiddenIn(h); onHiddenChange?.(h); };
  const ordered = order.map((n) => cards.find((c) => c.name === n)).filter((c): c is SideProfileCardSpec => !!c);
  const move = (n: string, d: -1 | 1) => {
    const i = order.indexOf(n); const j = i + d;
    if (i < 0 || j < 0 || j >= order.length) return;
    const o = order.slice(); o.splice(j, 0, o.splice(i, 1)[0]); setOrder(o);
  };
  const dragOver = (e: DragEvent<HTMLDivElement>, n: string) => {
    if (!drag.from) return;
    e.preventDefault();
    const r = e.currentTarget.getBoundingClientRect();
    setDrag({ ...drag, over: n, after: e.clientY > r.top + r.height / 2 });
  };
  const drop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const { from, over, after } = drag;
    if (from && over && from !== over) {
      const o = order.filter((x) => x !== from);
      const k = o.indexOf(over) + (after ? 1 : 0);
      o.splice(k, 0, from); setOrder(o);
    }
    setDrag({ from: null, over: null, after: false });
  };
  const what = kind === 'lead' ? 'lead' : kind === 'application' ? 'application' : 'participant';
  const copyAll = [name, phone, email].filter((x) => x && x !== '—').join('\n');
  const info = (label: string, value: ReactNode) => (
    <div className="min-w-0"><div className="text-xs text-grey-600">{label}</div><div className="text-sm font-medium text-grey-1000 truncate">{value || '—'}</div></div>
  );
  const allHidden = ordered.length > 0 && ordered.every((c) => hidden.includes(c.name));
  return (
    <aside data-v1="" className={clsx('pv-drawer', inlineHeight && 'pv-still', popupHidden && 'pv-out')} role="dialog" aria-label={`${name} preview`} aria-hidden={popupHidden || undefined}
      style={inlineHeight ? { position: 'relative', height: inlineHeight, animation: 'none' } : popupHidden ? { pointerEvents: 'none' } : undefined}>
      <div className="h-14 shrink-0 px-3 bg-white border-b border-primary-200 flex items-center gap-1">
        <IconButton icon="v:chevU" iconSize={18} size="36" aria-label={`Previous ${what}`} title="Previous (←)" disabled={position <= 1} onClick={() => onNav?.(-1)} />
        <IconButton icon="v:chevD" iconSize={18} size="36" aria-label={`Next ${what}`} title="Next (→)" disabled={position < 1 || position >= total} onClick={() => onNav?.(1)} />
        <span className="text-sm text-grey-600 ml-1 tabular-nums">{position} of {total.toLocaleString('en-US')}</span>
        <div className="ml-auto flex items-center gap-1">
          {setup ? (
            <button type="button" className="btn btn-p h-9 px-4 !text-sm" onClick={() => setSetup(false)}>Done</button>
          ) : (
            <>
              <IconButton icon="v:setting" iconSize={18} size="36" aria-label="Panel settings" title="Choose what shows in this panel" onClick={() => setSetup(true)} />
              <button type="button" className="iconbtn !w-9 !h-9" aria-label="Open full profile" title="Open full profile" onClick={onOpenFull}><ExpandIcon /></button>
            </>
          )}
          <IconButton icon="v:x" iconSize={18} size="36" aria-label="Close preview" title="Close (Esc)" onClick={onClose} />
        </div>
      </div>
      {programs?.length || leadTag ? <ProgramTags max={programsMax} tabs={programs ?? []} currentId={currentProgramId ?? programs?.[0]?.id ?? ''} onSelect={onProgramSelect} lead={leadTag} /> : null}
      <div className="flex-1 overflow-y-auto p-4" data-pvbody>
        {setup ? (
          <div className="rounded-xl bg-primary-50 border border-primary-200 p-3 mb-3 text-sm text-grey-800 flex items-start gap-2">
            <Icon name="v:info" size={18} color="var(--c-primary-1000)" /><span>Drag the cards to reorder them, and use the eye to show or hide them. Saved for you.</span>
          </div>
        ) : null}
        <div className="card !rounded-xl p-4">
          <div className="flex items-start gap-3">
            <Avatar name={name} size={48} />
            <div className="flex-1 min-w-0">
              <div className="cp-row">
                <span className="flex items-center gap-2 min-w-0">
                  {onRename ? <NameEdit name={name} onRename={onRename} /> : <span className="text-base font-semibold text-grey-1000 truncate">{name}</span>}
                  {kind === 'participant' && !statusHidden ? (
                    <WithExtra extra={statusExtra}><ParticipantStatusTag status={status} program={participant?.program} exit={exit} archived={archived} withdrawalRequested={withdrawalRequested} open={statusMenuOpen} onClick={(e) => onOpenStatusMenu?.(e.currentTarget)} /></WithExtra>
                  ) : null}
                </span>
                <CopyText variant="button" value={copyAll} label="Name, phone and email" onCopy={onCopy} />
              </div>
              {code ? <div className="-mt-0.5"><span className="text-xs text-grey-600">{code}</span></div> : null}
              <div className="pv-tags mt-1.5 text-sm min-w-0">
                {kind === 'lead' && lead ? (
                  <>
                    <span className="pv-fc"><EditableField type="single" label="Status" value={lead.status} cls={{ [lead.status]: NEU }} onOpen={(c) => onOpenLeadField?.('status', c)} /></span>
                    <span className="text-grey-400">•</span>
                    <span className="pv-fc"><EditableField type="single" label="Ranks" value={lead.rank} render={(v) => <RankTag value={v} />} onOpen={(c) => onOpenLeadField?.('rank', c)} /></span>
                  </>
                ) : null}
                {kind === 'application' ? <span className="text-secondary-1100 font-medium truncate">{school}</span> : null}
                {kind === 'participant' && schools ? (
                  <span className="flex flex-wrap gap-1.5 min-w-0">
                    {schools.map((u, i) => <span key={`${u.major}${i}`} className="pill !h-6 !text-[12px] bg-primary-100 text-primary-1000 max-w-full" title={u.school}><span className="truncate max-w-[200px]">{u.major}</span></span>)}
                  </span>
                ) : kind === 'participant' && participant ? (
                  <>
                    {programs?.length ? null : (
                      <>
                        <span className="text-secondary-1100 font-medium truncate">{participant.program}</span>
                        <span className="text-grey-400">•</span>
                      </>
                    )}
                    <span className="text-grey-600">{stageLine?.label ?? 'Current stage'}</span>
                    <span className="font-medium text-grey-1000">{(stageLine ? stageLine.value : participant.stage) || '—'}</span>
                  </>
                ) : null}
              </div>
              {kind === 'participant' && leadOf ? <LeadStatusRankRow status={leadOf.status} rank={leadOf.rank} onOpenStatus={(c) => onOpenLeadField?.('status', c)} onOpenRank={(c) => onOpenLeadField?.('rank', c)} /> : null}
              {kind === 'participant' && schoolsSummary ? <button type="button" className={clsx('mt-1 text-xs font-medium truncate max-w-full hover:underline text-left', schoolsSummary.cls)} onClick={() => onOpenCard?.('School applications')}>{schoolsSummary.text}</button> : null}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-primary-100">
            <div className="col-span-2 min-w-0">
              <div className="text-xs text-grey-600">Email</div>
              <div className="cp-row"><span className="text-sm font-medium text-grey-1000 truncate min-w-0"><CopyText value={email} label="Email" onCopy={onCopy} /></span></div>
            </div>
            {info('Phone', <CopyText value={phone} label="Phone number" onCopy={onCopy} />)}
            {info('Assigned to', <AssigneeDropdown value={assigned} onChange={onAssignedChange} />)}
            {kind === 'lead' ? info('Source', source) : kind === 'application' ? info('Major', major) : wideMajor !== undefined ? <div className="col-span-2 min-w-0">{info('Major', wideMajor)}</div> : info('Partner', partner)}
          </div>
          <div className="pv-acts mt-4">
            <button type="button" className="btn btn-p h-10 !text-sm" aria-pressed={!!chatOpen} onClick={onSendMessage}><MessageIcon />Send message</button>
            <button type="button" className="btn btn-w h-10 !text-sm" onClick={onOpenFull}><ExpandIcon />Open full profile</button>
            {kind === 'lead' ? (
              <button type="button" className="btn btn-w h-10 !text-sm col-span-2" aria-haspopup="menu" aria-expanded="false" onClick={(e) => onEnroll?.(e.currentTarget)}>
                <Icon name="vx:teacher" size={18} color="var(--c-primary-1000)" />Enroll{enrolledPrograms ? <> <span className="text-grey-500 font-normal">· in {enrolledPrograms} program{enrolledPrograms > 1 ? 's' : ''}</span></> : null}
              </button>
            ) : null}
          </div>
        </div>
        {banner}
        <div className="flex flex-col gap-3 mt-3">
          {ordered.map((c) => (
            <SideProfileCard
              key={c.name}
              name={c.name}
              count={c.count}
              plain={c.plain}
              className={c.className}
              setup={setup}
              hidden={hidden.includes(c.name)}
              dropMark={drag.over === c.name && drag.from !== c.name ? (drag.after ? 'b' : 'a') : undefined}
              onOpen={onOpenCard}
              onToggleHidden={toggleHidden}
              onMove={move}
              onDragStart={(e, n) => { setDrag({ from: n, over: null, after: false }); e.dataTransfer.effectAllowed = 'move'; }}
              onDragOver={dragOver}
              onDrop={drop}
              onDragEnd={() => setDrag({ from: null, over: null, after: false })}
            >
              {c.body}
            </SideProfileCard>
          ))}
        </div>
        {!setup && allHidden ? <div className="card !rounded-xl mt-3"><EmptyState title="All cards are hidden" description="Use the settings icon to show the cards you need." /></div> : null}
      </div>
      {footer}
    </aside>
  );
}

/** Prototype 13 Dec 19:16 (lead side profile): the lead's name, renamed in place. Hover = light background + pencil ("Edit name"); the field is selected on open;
 * an empty name shows "Enter a name." under it and stays open; the same name closes with no change. */
function NameEdit({ name, onRename }: { name: string; onRename: (name: string) => void }) {
  const [edit, setEdit] = useState(false);
  const [v, setV] = useState(name);
  const [err, setErr] = useState('');
  const inp = useRef<HTMLInputElement>(null);
  const done = useRef(false);
  useEffect(() => { if (edit) { inp.current?.focus(); inp.current?.select(); } }, [edit]);
  const open = () => { done.current = false; setV(name); setErr(''); setEdit(true); };
  const close = () => { done.current = true; setEdit(false); };
  const save = () => {
    if (done.current) return;
    const t = v.replace(/\s+/g, ' ').trim();
    if (!t) { setErr('Enter a name.'); inp.current?.focus(); return; }
    close();
    if (t !== name) onRename(t);
  };
  if (!edit) {
    return (
      <Tooltip content="Edit name">
        <span className="pv-nm" tabIndex={0} role="button" aria-label={`Edit name, ${name}`} onClick={(e) => { e.stopPropagation(); open(); }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } }}>
          <span className="text-base font-semibold text-grey-1000 truncate">{name}</span>
          <span className="pv-nm-ico" aria-hidden="true"><Icon name="v:edit" size={16} color="currentColor" /></span>
        </span>
      </Tooltip>
    );
  }
  return (
    <span className="pv-nm-box">
      <input ref={inp} className={clsx('pv-nm-in', err && 'is-err')} type="text" maxLength={80} aria-label="Lead name" aria-invalid={err ? true : undefined} value={v}
        onChange={(e) => { setV(e.target.value); setErr(''); }}
        onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); save(); } else if (e.key === 'Escape') { e.preventDefault(); close(); } }}
        onBlur={() => window.setTimeout(() => { if (!done.current && document.activeElement !== inp.current) { if (v.trim()) save(); else close(); } }, 0)} />
      {err ? <span className="pv-nm-err" role="alert">{err}</span> : null}
    </span>
  );
}
