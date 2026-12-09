// Page `CeTracker` — one component per state; ../routes.ts says which one each route renders.
import { useMemo, useState } from 'react';
import { ListPage } from '@/components/templates/ListPage';
import { Icon } from '@/components/atoms/Icon';
import { ProgramSwitcher } from '@/components/molecules/ProgramSwitcher';
import { ConfirmDialog } from '@/components/molecules/ConfirmDialog';
import { Toast } from '@/components/molecules/Toast';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { TrackerStatusTabs, TrackerExitedSwitch, type TrackerView, type ExitedSubView } from '@/components/organisms/TrackerStatusTabs';
import { DataTable } from '@/components/organisms/DataTable';
import { KanbanBoard, type KanbanColumn, type KanbanColumnAction } from '@/components/organisms/KanbanBoard';
import { PaxCard, FixturePageTable } from '@crm/shared/table/PaxCard';
import { LOADING_COLUMNS } from '@crm/shared/table/useTableFixture';
import { LoadError } from '@crm/shared/states/LoadError';
import type { TableFixture } from '@crm/shared/table/cells';
import { useResource, type ResourceKey } from '@crm/data';
import { ParticipantPeek } from '@crm/shared/profile/ParticipantPeek';
import { useProgram } from '@crm/shared/program/useProgram';
import { useTableControls } from '@crm/shared/table/useTableControls';
import { CONTROLS } from '@crm/shared/table/controls';

/** The prototype's `EX_STG`: the stage tabs of a Cultural Exchange program. */
const STAGES = ['Profile', 'Ticket', 'Interview', 'Visa', 'Travel'];
/** The prototype's `STEPS`: the steps of each stage, in order. */
const STEPS: Record<string, string[]> = { Profile: ['Application form', 'Passport copy', 'Photo'], Ticket: ['Flight booked', 'Ticket uploaded'], Interview: ['Interview booked', 'Interview passed'], Visa: ['DS-160 submitted', 'Visa appointment', 'Visa result'], Travel: ['Pre-departure briefing', 'Arrival confirmed'] };
const PAGE = 25;
/** `ce-kanban__<program>` (`extract-ce-kanban.py`): the Active participants a `kbCard` reads. */
interface KanbanFile { program: string; cards: Array<{ id: string; name: string; code: string; email: string; stage: string; done: number; steps: number[]; partner: string; assigned: string; reached: string; wr: number }> }
const STATUS_VIEWS = ['Completed', 'Exited', 'Archived'] as const;
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** One program's tracker, extracted from the prototype (`packages/mocks/scripts/extract-ce-tracker.py`): the 9 views (8 tabs + Exited › Pending, 9 Dec), each with its own columns and every row. */
interface TrackerFile { program: string; tabs: Array<{ t: string; n: string; q?: string }>; views: Record<string, TableFixture> }
type Cell = Record<string, unknown>;
const txt = (c: Cell | undefined) => String(c?.name ?? c?.t ?? c?.v ?? '').toLowerCase();

/** The prototype's search on the Tracker (`paxRows`): name, code, email and phone. */
const matching = (fx: TableFixture, query: string): TableFixture => {
  const q = query.trim().toLowerCase();
  if (!q) return fx;
  return { ...fx, rows: fx.rows.filter((r) => [txt(r.cells[0]), String((r.cells[0] as Cell).sub ?? '').toLowerCase(), txt(r.cells[1]), txt(r.cells[2])].some((v) => v.includes(q))) } as TableFixture;
};

const Page = ({ view: first, sub: firstSub = 'exited' }: { view: TrackerView; sub?: ExitedSubView }) => {
  const { programs, program, counts, defaultProgram, setProgram, setDefault } = useProgram('ce', 'ceTrack');
  const [toast, setToast] = useState<string | null>(null);
  const [undo, setUndo] = useState<(() => void) | null>(null);
  const [view, setView] = useState<TrackerView>(first);
  const [stage, setStage] = useState('Profile');
  const [sub, setSub] = useState<ExitedSubView>(firstSub);
  const [open, setOpen] = useState<string | null>(null);
  const [layout, setLayout] = useState<'table' | 'kanban'>('table');
  const [shown, setShown] = useState<Record<string, number>>({});
  const [hidden, setHidden] = useState<string[]>([]);
  const [moved, setMoved] = useState<Record<string, string>>({});
  const [ask, setAsk] = useState<{ code: string; name: string; from: string; to: string; missing: Array<[string, string]> } | null>(null);
  const [width, setWidth] = useState<Record<string, number>>({});
  const [sort, setSort] = useState<Record<string, 'name' | 'progress' | 'reached' | null>>({});
  const [status, setStatus] = useState<(typeof STATUS_VIEWS)[number]>(first === 'Active' ? 'Completed' : first);
  const [query, setQueryRaw] = useState('');
  const [page, setPage] = useState(1);
  const setQuery = (q: string) => { setQueryRaw(q); setPage(1); } /* a new search starts on page 1, as the prototype does */;
  const file = useResource(`ce-tracker__${slug(program)}` as ResourceKey);
  const data = file.data as unknown as TrackerFile | undefined;
  const board = useResource(`ce-kanban__${slug(program)}` as ResourceKey, { enabled: layout === 'kanban' });
  const columns = useMemo<KanbanColumn[]>(() => {
    const q = query.trim().toLowerCase();
    const all = ((board.data as unknown as KanbanFile | undefined)?.cards ?? []).filter((c) => !q || `${c.name} ${c.code} ${c.email}`.toLowerCase().includes(q));
    return STAGES.map((st) => {
      let cs = all.map((c) => (moved[c.code] ? { ...c, stage: moved[c.code], done: c.steps[STAGES.indexOf(moved[c.code])] } : c)).filter((c) => c.stage === st);
      const by = sort[st];
      if (by) cs = [...cs].sort(by === 'name' ? (a, b) => a.name.localeCompare(b.name) : by === 'progress' ? (a, b) => b.done / STEPS[st].length - a.done / STEPS[st].length : (a, b) => (Date.parse(a.reached) < Date.parse(b.reached) ? 1 : -1));
      return { stage: st, minimised: hidden.includes(st), width: width[st], pageSize: shown[st] ?? PAGE,
        cards: cs.map((c) => ({ name: c.name, code: c.code, stage: st, steps: STEPS[st], done: c.done, ready: c.done >= STEPS[st].length && st !== 'Travel', status: 'Active' as const, withdrawalRequested: !!c.wr, partner: c.partner || undefined, assigned: c.assigned || undefined })) };
    });
  }, [board.data, query, shown, hidden, width, sort, moved]);
  const onColumn = (st: string, a: KanbanColumnAction) => {
    if (a === 'Collapse column') setHidden((h) => [...h, st]);
    else if (a.startsWith('Width')) setWidth((w) => ({ ...w, [st]: { 'Width: Compact': 248, 'Width: Default': 300, 'Width: Wide': 380 }[a as string] as number }));
    else setSort((m) => ({ ...m, [st]: a === 'Default order' ? null : a.includes('name') ? 'name' : a.includes('progress') ? 'progress' : 'reached' }));
  };
  const doMove = (code: string, name: string, to: string) => {
    const prev = moved[code];
    setMoved((m) => ({ ...m, [code]: to }));
    setToast(`${name} moved to ${to}`);
    setUndo(() => () => setMoved((m) => { const n = { ...m }; if (prev) n[code] = prev; else delete n[code]; return n; }));
  };
  const onMoveCard = (from: string, code: string, to: string) => {
    const c = (board.data as unknown as KanbanFile | undefined)?.cards.find((x) => x.code === code);
    if (!c) return;
    const fi = STAGES.indexOf(from), ti = STAGES.indexOf(to);
    const missing = ti > fi ? STAGES.slice(fi, ti).flatMap((s, i) => STEPS[s].slice(c.steps[fi + i]).map((x): [string, string] => [s, x])) : [];
    if (missing.length) setAsk({ code, name: c.name, from, to, missing }); else doMove(code, c.name, to);
  };
  const key = view === 'Active' ? stage : status === 'Exited' && sub === 'pending' ? 'Pending' : status;
  const count = (label: string) => Number(data?.tabs.find((t) => t.t === label)?.n.replace(/,/g, '') ?? 0);
  /** Withdrawal requests waiting in this program (the red count on the Exited tab, prototype `pstTabs`, 9 Dec). */
  const pending = Number(data?.tabs.find((t) => t.t === 'Exited')?.q?.replace(/,/g, '') ?? 0);
  const fixture = useMemo(() => (data?.views[key] ? matching(data.views[key], query) : undefined), [data, key, query]);
  const ctl = useTableControls(data?.views[key], CONTROLS.tracker);
  const go = (v: TrackerView, s = stage, st = status, sb: ExitedSubView = 'exited') => { setOpen(null); ctl.reset(); setView(v); setStage(s); setStatus(st); setSub(sb); setPage(1); };
  return (
    <ListPage route="tracker" chips={<ProgramSwitcher programs={programs} value={program} counts={counts} defaultProgram={defaultProgram} onDefaultChange={setDefault} onApplied={(m) => { setUndo(null); setToast(m); }}
      onChange={(p) => { setOpen(null); setProgram(p); setPage(1); setQueryRaw(''); ctl.reset(); }} />}>
      <PaxCard>
        {layout === 'kanban' ? null : <TrackerStatusTabs stages={STAGES.map((s) => ({ stage: s, count: count(s) }))} stage={stage} view={view}
          counts={{ Completed: count('Completed'), Exited: count('Exited'), Archived: count('Archived') }} pending={pending}
          onStageChange={(s) => go('Active', s)} onViewChange={(v) => go(v, 'Profile', v)} />}
        <TableToolbar variant="participants" leading={view === 'Exited' && layout === 'table' ? <TrackerExitedSwitch value={sub} exited={count('Exited')} pending={pending} onChange={(v) => go('Exited', stage, 'Exited', v)} /> : undefined} layout={layout} onLayoutChange={setLayout} query={query} onQueryChange={setQuery} onClearSearch={() => setQuery('')} {...ctl.toolbar} extra={<button type="button" className="btn btn-p h-10 px-4" aria-label="Add"><Icon name="v:plus" size={18} />Add</button>} />
        {layout === 'kanban' ? <KanbanBoard columns={columns}
            onColumnAction={onColumn} onMoveCard={onMoveCard} onOpenCard={(_st, code) => { const c = (board.data as unknown as KanbanFile | undefined)?.cards.find((x) => x.code === code); if (c) setOpen(c.id); }} onExpand={(st) => setHidden((h) => h.filter((x) => x !== st))}
            onShowMore={(st) => setShown((m) => ({ ...m, [st]: (m[st] ?? PAGE) + PAGE }))} />
          : file.isError ? <LoadError what="this table" table onRetry={() => void file.refetch()} />
          : fixture ? <FixturePageTable key={key} bulkTable="ceTrack" onRowClick={(r: { id: string }) => setOpen(r.id)} fixture={fixture} query={query} onClearSearch={() => setQuery('')} page={page} onPageChange={setPage} {...ctl.tableProps} />
          : <DataTable variant="page" loading columns={LOADING_COLUMNS} rows={[]} />}
      </PaxCard>
      {ctl.overlays}
      {open ? <ParticipantPeek program={program} id={open} ids={layout === 'kanban' ? (board.data as unknown as KanbanFile | undefined)?.cards.map((c) => c.id) ?? [] : fixture?.rows.map((r) => String(r.id)) ?? []} onChange={setOpen} onClose={() => setOpen(null)} /> : null}
      {ask ? <ConfirmDialog title={`Move ${ask.name} to ${ask.to}?`} confirmLabel="Move anyway" onCancel={() => setAsk(null)} onConfirm={() => { doMove(ask.code, ask.name, ask.to); setAsk(null); }}>
        <p className="text-sm mb-3">{ask.missing.length} step{ask.missing.length > 1 ? 's are' : ' is'} not complete yet. The participant can still be moved — the steps stay open in their stage.</p>
        <ul className="flex flex-col gap-2">{ask.missing.map(([s, x]) => <li key={s + x} className="flex items-center gap-2 text-sm"><span className="w-5 h-5 rounded-full border-2 border-grey-300" /><span className="text-grey-1000">{x}</span><span className="pill !h-6 !px-2 !text-[11px] bg-primary-100 text-primary-1000 ml-auto">{s}</span></li>)}</ul>
      </ConfirmDialog> : null}
      {toast ? <Toast message={toast} open autoClose onUndo={undo ?? undefined} onClose={() => { setToast(null); setUndo(null); }} /> : null}
    </ListPage>
  );
};

/** `#tracker` — `paxPage('ceTrack')`, Active view: stage tabs with counts, then Completed / Exited / Archived (v1.1.0), Table / Kanban switch, every participant of Travel in Turkey (Profile stage first) with the Participant status column and the Preview + ⋮ actions. */
export const Default = () => <Page view="Active" />;
/** Completed tab (v1.1.0): the 6 completed participants. */
export const Completed = () => <Page view="Completed" />;
/** Exited tab (v1.1.0): the 19 exited participants, status tag with the reason. */
export const Exited = () => <Page view="Exited" />;
/** Exited tab › Pending (9 Dec): the withdrawal requests still waiting (Active participants with a request from the Student Portal) — where the bell's "Show all withdrawals" lands. */
export const ExitedPending = () => <Page view="Exited" sub="pending" />;
/** Archived tab (v1.1.0): archived Completed and Exited records. */
export const Archived = () => <Page view="Archived" />;
