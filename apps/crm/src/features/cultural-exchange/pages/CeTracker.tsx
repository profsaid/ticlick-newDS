// Page `CeTracker` — one component per state; ../routes.ts says which one each route renders.
import { openColumnSettings } from '@crm/shared/table/useColumnSettings';
import { RowOpsContext } from '@crm/shared/table/cells';
import { bigToast, toast as showToast } from '@crm/shared/toast/toast';
import { useEffect, useMemo, useState } from 'react';
import { ListPage } from '@/components/templates/ListPage';
import { Icon } from '@/components/atoms/Icon';
import { ProgramSwitcher } from '@/components/molecules/ProgramSwitcher';
import { Shell } from '@crm/shared/status/MoveShell';
import { StatusToast } from '@/components/molecules/StatusToast';
import { Toast } from '@/components/molecules/Toast';
import { PickerPopover } from '@/components/molecules/PickerPopover';
import { Avatar } from '@/components/atoms/Avatar';
import { dateFilterMatches } from '@/components/organisms/DataTable';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { TrackerStatusTabs, type TrackerView } from '@/components/organisms/TrackerStatusTabs';
import { DataTable } from '@/components/organisms/DataTable';
import { KanbanBoard, type KanbanColumn, type KanbanColumnAction } from '@/components/organisms/KanbanBoard';
import { PaxCard, FixturePageTable } from '@crm/shared/table/PaxCard';
import { LOADING_COLUMNS } from '@crm/shared/table/useTableFixture';
import { LoadError } from '@crm/shared/states/LoadError';
import type { TableFixture } from '@crm/shared/table/cells';
import { useResource, type ResourceKey } from '@crm/data';
import { ParticipantPeek } from '@crm/shared/profile/ParticipantPeek';
import { useProgram } from '@crm/shared/program/useProgram';
import { useVisaRecords } from '@crm/shared/visa/store';
import { builtLedger, useLedger } from '@crm/shared/ledger/store';
import { withVisa } from '@crm/shared/visa/CeVisaCell';
import { usePaxChanges, trackerView, inPending, takeTrackerPending } from '@crm/shared/status/paxStatus';
import type { ProgramRecord } from '@crm/shared/status/useStatusFlow';
import { useTableControls } from '@crm/shared/table/useTableControls';
import { EMPLOYEES, editPax, restorePax, usePaxEdits } from '@crm/shared/status/paxEdits';
import { cellText, isoOfText } from '@crm/shared/table/cells';
import { CONTROLS } from '@crm/shared/table/controls';
import { usePlEdits, withPlacements, openAssign, type PlView } from '@crm/shared/placements/status';
import { PlacementMore } from '@crm/shared/placements/PlacementMore';
import { fixtureModel, useBulk, useEveryProgram } from '@crm/shared/table/useBulkActions';
import { useRecEdits } from '@crm/shared/table/fc';
import { removedScope } from '@crm/shared/table/cells';

/** The prototype's `EX_STG`: the stage tabs of a Cultural Exchange program. */
const STAGES = ['Profile', 'Ticket', 'Interview', 'Visa', 'Travel'];
/** The prototype's `STEPS`: the steps of each stage, in order. */
const STEPS: Record<string, string[]> = { Profile: ['Application form', 'Passport copy', 'Photo'], Ticket: ['Flight booked', 'Ticket uploaded'], Interview: ['Interview booked', 'Interview passed'], Visa: ['Visa received'] /* 24 Dec: the visa records replace DS-160 / appointment / result */, Travel: ['Pre-departure briefing', 'Arrival confirmed'] };
const PAGE = 25;
/** `ce-kanban__<program>` (`extract-ce-kanban.py`): the Active participants a `kbCard` reads. */
interface KanbanFile { program: string; cards: Array<{ id: string; name: string; code: string; email: string; stage: string; done: number; steps: number[]; partner: string; assigned: string; reached: string; wr: number; act: number }> }
const STATUS_VIEWS = ['Completed', 'Exited'] as const;
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** One program's tracker, extracted from the prototype (`packages/mocks/scripts/extract-ce-tracker.py`): the 5 stage views, Completed, Exited and Exited › Pending,
 * each with its own columns and every row. Completed / Exited hold the archived rows too, marked `arch` (13 Dec: Archived is a filter, not a tab). */
interface TrackerFile { program: string; tabs: Array<{ t: string; n: string }>; views: Record<string, TableFixture>; /** The step cells of the Completed / Exited / Pending records under the other stages (the views hold Profile's). */ statusSteps?: Record<string, { cols: TableFixture['cols']; rows: Record<string, Cell[]> }> }
type Cell = Record<string, unknown>;

/**
 * The tracker's views after this session's status changes (prototype: `pstDo` edits the record and every tab is filtered from the records again):
 * a participant listed under the tab of its new status (Completed / Exited, or its stage again; archived ones marked `arch`), in Exited › Pending while a withdrawal request is open,
 * deleted ones gone, ids in the prototype's order. A row that moves keeps the 19 shared columns; the columns only the other view has are filled with a dash.
 */
type Row = TableFixture['rows'][number] & { arch?: number };
function withChanges(views: Record<string, TableFixture>, changes: Record<string, ProgramRecord>): Record<string, TableFixture> {
  if (!Object.keys(changes).length) return views;
  const moved = new Set<string>();
  const rows: Record<string, Row[]> = Object.fromEntries(Object.keys(views).map((v) => [v, []]));
  const put = (to: string, v: string, fx: TableFixture, r: Row, c?: ProgramRecord) => {
    const arch = c ? (c.archived && c.status !== 'Active' ? 1 : undefined) : r.arch;
    if (to === v) { rows[to].push(arch === r.arch ? r : { ...r, arch }); return; }
    moved.add(to);
    const from = fx.cols.map((x) => x.label);
    rows[to].push({ ...r, arch, cells: views[to].cols.map((col) => r.cells[from.indexOf(col.label)] ?? { k: 'dash', t: '–' }) });
  };
  const seen = new Set<string>();
  for (const [v, fx] of Object.entries(views)) {
    if (v === 'Pending' || v === 'All') continue;
    for (const r of fx.rows as Row[]) {
      const c = changes[r.id];
      const to = c ? trackerView(c) : v;
      if (to && rows[to]) put(to, v, fx, r, c);
      if (c && inPending(c) && rows.Pending && !seen.has(r.id)) { seen.add(r.id); put('Pending', v, fx, r, c); }
    }
  }
  for (const r of (views.Pending?.rows ?? []) as Row[]) {
    const c = changes[r.id];
    if (!c) rows.Pending.push(r);
  }
  const n = (id: string) => Number(id.replace(/\D/g, ''));
  /* All lists a record wherever it moved: only a delete drops it and an archive marks it */
  if (rows.All) rows.All = (views.All.rows as Row[]).filter((r) => !changes[r.id]?.deleted).map((r) => { const c = changes[r.id]; return c ? { ...r, arch: c.archived && c.status !== 'Active' ? 1 : undefined } : r; });
  return Object.fromEntries(Object.entries(views).map(([v, fx]) => [v, { ...fx, rows: moved.has(v) ? [...rows[v]].sort((a, b) => n(a.id) - n(b.id)) : rows[v] }]));
}
/** Assigned to / Partner edited this session (Kanban Assign, table pickers): the cell shows the new name; cleared shows the empty cell. */
function withEdits(views: Record<string, TableFixture>, edits: Record<string, { assigned?: string; partner?: string; updWhat?: string }>): Record<string, TableFixture> {
  if (!Object.keys(edits).length) return views;
  const initials = (n: string) => n.split(' ').map((x) => x[0]).slice(0, 2).join('');
  return Object.fromEntries(Object.entries(views).map(([v, fx]) => {
    const ai = fx.cols.findIndex((c) => c.label === 'Assigned to'), pi = fx.cols.findIndex((c) => c.label === 'Partner');
    return [v, { ...fx, rows: fx.rows.map((r) => {
      const e = edits[r.id];
      if (!e) return r;
      const cells = r.cells.slice();
      if (e.assigned !== undefined && ai >= 0) cells[ai] = { ...cells[ai], v: e.assigned ? `${initials(e.assigned)} ${e.assigned}` : '' } as never;
      const ui = fx.cols.findIndex((c) => c.label === 'Last update');
      if (e.updWhat && ui >= 0) cells[ui] = { k: 'two', a: 'Today', b: e.updWhat, cls: 'cell text-grey-900', cb: 'sub2' } as never;
      if (e.partner !== undefined && pi >= 0) cells[pi] = { ...cells[pi], v: e.partner ? `${initials(e.partner)} ${e.partner}` : '' } as never;
      return { ...r, cells };
    }) }];
  }));
}
/** A change in a record's invoices shows in its "Last update" (prototype `r.upd=0; r.updWhat=…`). */
function withLedger(fx: TableFixture): TableFixture {
  const at = fx.cols.findIndex((c) => c.label === 'Last update');
  if (at < 0) return fx;
  return { ...fx, rows: fx.rows.map((r) => {
    const what = builtLedger(r.id)?.updWhat;
    if (!what) return r;
    const cells = r.cells.slice();
    cells[at] = { k: 'two', a: 'Today', b: what, cls: 'cell text-grey-900', cb: 'sub2' } as never;
    return { ...r, cells };
  }) };
}
/** Saved in the application review: the prototype writes the text 'Just now' into a number of days, so its cell reads "Just now days ago" (copied as it is). */
function withSaved(fx: TableFixture, edits: Record<string, { saved?: boolean }>): TableFixture {
  const at = fx.cols.findIndex((c) => c.label === 'Last update');
  if (at < 0 || !Object.values(edits).some((e) => e.saved)) return fx;
  return { ...fx, rows: fx.rows.map((r) => {
    if (!edits[r.id]?.saved) return r;
    const cells = r.cells.slice();
    cells[at] = { ...cells[at], a: 'Just now days ago', cls: 'cell text-grey-900' } as never;
    return { ...r, cells };
  }) };
}
/** Completed / Exited / Exited › Pending keep the step columns of the stage tab chosen last (the prototype's `ui.stage`): Visa and All have none. */
function withStageSteps(views: Record<string, TableFixture>, raw: TrackerFile, stage: string): Record<string, TableFixture> {
  if (stage === 'Profile') return views;
  const own = STEPS.Profile, cols = raw.statusSteps?.[stage]?.cols ?? [];
  return Object.fromEntries(Object.entries(views).map(([v, fx]) => {
    if (v !== 'Completed' && v !== 'Exited' && v !== 'Pending') return [v, fx];
    const labels = fx.cols.map((c) => c.label);
    const end = labels.indexOf('Actions'), from = labels.indexOf('Last update') + 1;
    if (from < 1 || end < 0 || !own) return [v, fx];
    /* a participant who reached this tab during the session has no extracted step cells: its row in the stage view has them */
    const inStage = new Map((raw.views[stage]?.rows ?? []).map((r) => [r.id, r]));
    const at = raw.views[stage]?.cols.map((c) => c.label) ?? [];
    return [v, { ...fx, cols: [...fx.cols.slice(0, from), ...cols, ...fx.cols.slice(end)], rows: fx.rows.map((r) => {
      const steps = raw.statusSteps?.[stage]?.rows[r.id] ?? cols.map((c) => inStage.get(r.id)?.cells[at.indexOf(c.label)] ?? { k: 'dash', t: '–' });
      return { ...r, cells: [...r.cells.slice(0, from), ...steps, ...r.cells.slice(end)] };
    }) } as TableFixture];
  }));
}
/** Every participant of the program with the columns of the tab shown, whatever stage or status each is under (the bulk bar and its export). */
function everyone(views: Record<string, TableFixture>, cols: TableFixture['cols'], base: TableFixture): TableFixture {
  const rows = new Map<string, TableFixture['rows'][number]>();
  for (const fx of [base, ...Object.values(views)]) {
    const from = fx.cols.map((c) => c.label);
    for (const r of fx.rows) if (!rows.has(r.id)) rows.set(r.id, fx === base ? r : { ...r, cells: cols.map((c) => r.cells[from.indexOf(c.label)] ?? { k: 'dash', t: '–' }) });
  }
  return { ...base, cols, rows: [...rows.values()] };
}
const txt = (c: Cell | undefined) => String(c?.name ?? c?.t ?? c?.v ?? '').toLowerCase();

/** The prototype's search on the Tracker (`paxRows`): name, code, email and phone. */
const matching = (fx: TableFixture, query: string): TableFixture => {
  const q = query.trim().toLowerCase();
  if (!q) return fx;
  return { ...fx, rows: fx.rows.filter((r) => [txt(r.cells[0]), String((r.cells[0] as Cell).sub ?? '').toLowerCase(), txt(r.cells[1]), txt(r.cells[2])].some((v) => v.includes(q))) } as TableFixture;
};

const Page = ({ view: asked }: { view: TrackerView }) => {
  const [first] = useState<TrackerView>(() => (takeTrackerPending() ? 'Exited' : asked)) /* the bell's "Show all withdrawals" opens Exited › Pending */;
  const { programs, program, counts, defaultProgram, setProgram, setDefault } = useProgram('ce', 'ceTrack');
  const [toast, setToast] = useState<string | null>(null);
  const [undo, setUndo] = useState<(() => void) | null>(null);
  const [view, setView] = useState<TrackerView>(first);
  const [stage, setStage] = useState('Profile') /* 'All' = every stage + Completed + Exited (24 Dec) */;
  const [open, setOpen] = useState<string | null>(null);
  const [viewIds, setViewIds] = useState<string[] | null>(null) /* the rows as the table lists them (filters, sort): Previous / Next follow it */;
  const [layout, setLayout] = useState<'table' | 'kanban'>('table');
  const [shown, setShown] = useState<Record<string, number>>({});
  const [hidden, setHidden] = useState<string[]>([]);
  const [moved, setMoved] = useState<Record<string, string>>({});
  const [ask, setAsk] = useState<{ code: string; name: string; from: string; to: string; missing: Array<[string, string]> } | null>(null);
  const [width, setWidth] = useState<Record<string, number>>({});
  const [pick, setPick] = useState<{ id: string; name: string; anchor: HTMLElement } | null>(null) /* the Assigned to picker of a card (`cellPick`) */;
  const [sort, setSort] = useState<Record<string, 'name' | 'progress' | 'reached' | null>>({});
  const [status, setStatus] = useState<(typeof STATUS_VIEWS)[number]>(first === 'Active' ? 'Completed' : first);
  const [pend, setPend] = useState(first === 'Exited') /* Exited › Pending | Confirmed: Exited opens on Pending (9 Dec 20:23) */;
  const [query, setQueryRaw] = useState('');
  const [page, setPage] = useState(1);
  const setQuery = (q: string) => { setQueryRaw(q); setPage(1); } /* a new search starts on page 1, as the prototype does */;
  const file = useResource(`ce-tracker__${slug(program)}` as ResourceKey);
  const raw = file.data as unknown as TrackerFile | undefined;
  const changes = usePaxChanges(program);
  const edited = usePaxEdits(program);
  const visas = useVisaRecords(program);
  const { version: ledgerVersion } = useLedger(false);
  const plEdits = usePlEdits(program);
  const data = useMemo(() => (raw ? { ...raw, views: Object.fromEntries(Object.entries(withStageSteps(withEdits(withChanges(raw.views, changes), edited), raw, stage)).map(([v, fx]) => [v, withSaved(withPlacements(withLedger(withVisa(fx, visas)), plEdits) as TableFixture, edited)])) as Record<string, TableFixture> } : undefined), [raw, changes, edited, visas, ledgerVersion, plEdits, stage]);
  const removedRows = useRecEdits(removedScope());
  const every = useEveryProgram('ceTrack', programs, counts);
  const [plMore, setPlMore] = useState<{ anchor: HTMLElement; ids: string[]; clear: () => void } | null>(null) /* bulk More → Assign placements (prototype `paxMore`) */;
  const key = view === 'Active' ? stage : view === 'Exited' && pend ? 'Pending' : status;
  const [archSel, setArchSel] = useState<string[]>([]);
  /** Archived filter (13 Dec, prototype `pstArchOk`): nothing picked = archived records stay out; picked values are applied by the table's row filter. */
  const archOk = (r: Row) => archSel.length > 0 || !r.arch;
  const shownViews = useMemo(() => (data ? Object.fromEntries(Object.entries(data.views).map(([v, fx]) => [v, { ...fx, rows: (fx.rows as Row[]).filter(archOk) }])) as Record<string, TableFixture> : undefined), [data, archSel]); // eslint-disable-line react-hooks/exhaustive-deps
  const count = (label: string) => {
    const rs = (data?.views[label]?.rows ?? []) as Row[];
    if (!archSel.length) return rs.filter((r) => !r.arch).length;
    return rs.filter((r) => (archSel.includes('Archived') && !!r.arch) || (archSel.includes('Not archived') && !r.arch)).length;
  };
  const fixture = useMemo(() => (shownViews?.[key] ? matching(shownViews[key], query) : undefined), [shownViews, key, query]);
  const bulk = useBulk({
    model: data?.views[key] ? fixtureModel('ceTrack', everyone(data.views, data.views[key].cols, data.views[key]), removedRows, program, every) : null,
    view: viewIds,
    onMore: (ids, clear) => setPlMore({ anchor: [...document.querySelectorAll<HTMLElement>('#bulkbar button[aria-label="More"]')].pop()!, ids, clear }),
  });
  /** On the board the Filter panel offers the values of every stage (Stages included), as the prototype does; on the table, those of the tab shown. */
  const boardFx = useMemo(() => (data?.views.Profile ? { ...data.views.Profile, rows: STAGES.flatMap((st) => data.views[st]?.rows ?? []) } : undefined), [data]);
  const ctl = useTableControls(layout === 'kanban' ? boardFx : data?.views[key], CONTROLS.tracker);
  const archNow = ctl.tableProps.filters['x:Archived'] ?? [];
  if (archNow.join('|') !== archSel.join('|')) setArchSel(archNow);
  /** The Filter panel applies to the board too (prototype `kbBoard` → `paxFilter(r)`): a card passes when its row in the stage view passes every field. */
  const rowsById = useMemo(() => {
    const m = new Map<string, { fx: TableFixture; row: TableFixture['rows'][number] }>();
    if (data) for (const st of STAGES) { const fx = data.views[st]; if (fx) for (const r of fx.rows) m.set(r.id, { fx, row: r }); }
    return m;
  }, [data]);
  const passes = (c: { id: string }) => {
    const act = Object.entries(ctl.tableProps.filters).filter(([, v]) => v && v.length);
    if (!act.length) return true;
    const hit = rowsById.get(c.id);
    if (!hit) return true;
    return act.every(([fk, set]) => {
      const kind = fk[0] === '@' || fk[0] === '#' ? fk[0] : '';
      const cell = hit.row.cells[Number((kind ? fk.slice(1) : fk).slice(1))];
      if (cell?.k === 'visa') return kind === '@' ? (set[0] === 'none' ? !cell.date : dateFilterMatches(set[0], String(cell.date), new Date().toISOString().slice(0, 10))) : set.includes(String(cell.t));
      if (kind === '@') return set[0] === 'none' ? !isoOfText(cellText(cell)) : dateFilterMatches(set[0], isoOfText(cellText(cell)), new Date().toISOString().slice(0, 10));
      if (kind === '#') { const n = parseInt(String(cell?.t ?? '0'), 10) || 0; return set.includes(n === 0 ? 'No notes' : n === 1 ? '1 note' : `${n} notes`); }
      const t = cellText(cell);
      return t && t !== '—' ? set.includes(t) : set.includes('__none');
    });
  };
  const board = useResource(`ce-kanban__${slug(program)}` as ResourceKey, { enabled: layout === 'kanban' });
  const columns = useMemo<KanbanColumn[]>(() => {
    const q = query.trim().toLowerCase();
    const all = ((board.data as unknown as KanbanFile | undefined)?.cards ?? []).filter((c) => (!q || `${c.name} ${c.code} ${c.email}`.toLowerCase().includes(q)) && (changes[c.id] ? changes[c.id].status === 'Active' && trackerView(changes[c.id]) === changes[c.id].stage : !!c.act) /* the board lists Active participants: Completed, Exited, archived and deleted leave it, and come back when a change makes them Active again */ && passes(c));
    return STAGES.map((st) => {
      let cs = all.map((c) => { const to = changes[c.id]?.stage; return to && to !== c.stage && STAGES.includes(to as never) ? { ...c, stage: to, done: c.steps[STAGES.indexOf(to as never)] } : c; }).map((c) => (moved[c.code] ? { ...c, stage: moved[c.code], done: c.steps[STAGES.indexOf(moved[c.code])] } : c)).filter((c) => c.stage === st);
      const by = sort[st];
      if (by) cs = [...cs].sort(by === 'name' ? (a, b) => a.name.localeCompare(b.name) : by === 'progress' ? (a, b) => b.done / STEPS[st].length - a.done / STEPS[st].length : (a, b) => (Date.parse(a.reached) < Date.parse(b.reached) ? 1 : -1));
      return { stage: st, minimised: hidden.includes(st), width: width[st], pageSize: shown[st] ?? PAGE,
        cards: cs.map((c) => ({ name: c.name, code: c.code, stage: st, steps: STEPS[st], done: c.done, ready: c.done >= STEPS[st].length && st !== 'Travel', status: 'Active' as const, withdrawalRequested: !!c.wr, partner: (c.id in edited && edited[c.id].partner !== undefined ? edited[c.id].partner : c.partner) || undefined, assigned: (c.id in edited && edited[c.id].assigned !== undefined ? edited[c.id].assigned : c.assigned) || undefined })) };
    });
  }, [board.data, query, shown, hidden, width, sort, moved, changes, edited, ctl.tableProps.filters, rowsById]); // eslint-disable-line react-hooks/exhaustive-deps
  const cur = (id: string) => (id in edited && edited[id].assigned !== undefined ? edited[id].assigned : (board.data as unknown as KanbanFile | undefined)?.cards.find((x) => x.id === id)?.assigned) || '';
  const onColumn = (st: string, a: KanbanColumnAction) => {
    if (a === 'Collapse column') setHidden((h) => [...h, st]);
    else if (a.startsWith('Width')) setWidth((w) => ({ ...w, [st]: { 'Width: Compact': 248, 'Width: Default': 300, 'Width: Wide': 380 }[a as string] as number }));
    else setSort((m) => ({ ...m, [st]: a === 'Default order' ? null : a.includes('name') ? 'name' : a.includes('progress') ? 'progress' : 'reached' }));
  };
  const [moveToast, setMoveToast] = useState<{ message: string; undo: () => void } | null>(null) /* after "Move anyway": the toast with the popup's arrow */;
  const doMove = (code: string, name: string, to: string, confirmed?: boolean) => {
    const prev = moved[code];
    setMoved((m) => ({ ...m, [code]: to }));
    const message = `${name} moved to ${to} stage`;
    const undo = () => { setMoved((m) => { const n = { ...m }; if (prev) n[code] = prev; else delete n[code]; return n; }); showToast('Undone'); };
    if (confirmed) setMoveToast({ message, undo }); else bigToast(message, undo);
  };
  const onMoveCard = (from: string, code: string, to: string) => {
    const c = (board.data as unknown as KanbanFile | undefined)?.cards.find((x) => x.code === code);
    if (!c) return;
    const fi = STAGES.indexOf(from), ti = STAGES.indexOf(to);
    const missing = ti > fi ? STAGES.slice(fi, ti).flatMap((s, i) => STEPS[s].slice(c.steps[fi + i]).map((x): [string, string] => [s, x])) : [];
    if (missing.length) setAsk({ code, name: c.name, from, to, missing }); else doMove(code, c.name, to);
  };
  const [visaAsk, setVisaAsk] = useState(0) /* a Visa status cell opens the side profile on its Visa Info card */;
  const [payAsk, setPayAsk] = useState(0) /* an Invoice cell opens it on its Payments card */;
  const [plAsk, setPlAsk] = useState(0) /* an approved Placement status opens it on its Placements card */;
  const rowOps = useMemo(() => ({ placement: (id: string) => { setVisaAsk(0); setPayAsk(0); setPlAsk((n) => n + 1); setOpen(id); }, preview: (id: string) => { setPlAsk(0); setVisaAsk(0); setPayAsk(0); setOpen(id); }, visa: (id: string) => { setPayAsk(0); setVisaAsk((n) => n + 1); setOpen(id); }, payments: (id: string) => { setVisaAsk(0); setPayAsk((n) => n + 1); setOpen(id); } }), []);
  const go = (v: TrackerView, s = stage, st = status) => { setOpen(null); ctl.reset(); setView(v); setStage(s); setStatus(st); setPend(v === 'Exited'); setPage(1); };
  useEffect(() => {
    const f = () => { if (takeTrackerPending()) { setLayout('table'); setQueryRaw(''); go('Exited', 'Profile', 'Exited'); } };
    window.addEventListener('ce-tracker-pending', f);
    return () => window.removeEventListener('ce-tracker-pending', f);
  });
  return (
    <ListPage route="tracker" chips={<ProgramSwitcher programs={programs} value={program} counts={counts} defaultProgram={defaultProgram} onDefaultChange={setDefault} onApplied={(m) => { setUndo(null); setToast(m); }}
      onChange={(p) => { setOpen(null); setProgram(p); setPage(1); setQueryRaw(''); ctl.reset(); }} />}>
      <PaxCard>
        {layout === 'kanban' ? null : <TrackerStatusTabs stages={['All', ...STAGES].map((s) => ({ stage: s, count: count(s) }))} stage={stage} view={view}
          counts={{ Completed: count('Completed'), Exited: count('Exited') }} pending={data?.views.Pending?.rows.length ?? 0} pendingOn={pend}
          onStageChange={(s) => go('Active', s)} onViewChange={(v) => go(v, stage, v)} onPendingChange={(v) => { setOpen(null); setPend(v); setPage(1); }} />}
        <TableToolbar variant="participants" layout={layout} onLayoutChange={setLayout} query={query} onQueryChange={setQuery} onClearSearch={() => setQuery('')} {...ctl.toolbar} onSettings={() => openColumnSettings('page:tracker')} extra={<button type="button" className="btn btn-p h-10 px-4" aria-label="Add" onClick={() => showToast('Add Participants — not part of this flow')}><Icon name="v:plus" size={18} />Add</button>} />
        {layout === 'kanban' ? <KanbanBoard columns={columns}
            onColumnAction={onColumn} onMoveCard={onMoveCard} onResizeColumn={(st, w) => setWidth((m) => { const n = { ...m }; if (w) n[st] = w; else delete n[st]; return n; })} onAssignCard={(_st, code, anchor) => { const c = (board.data as unknown as KanbanFile | undefined)?.cards.find((x) => x.code === code); if (c) setPick({ id: c.id, name: c.name, anchor }); }} onOpenCard={(_st, code) => { const c = (board.data as unknown as KanbanFile | undefined)?.cards.find((x) => x.code === code); if (c) setOpen(c.id); }} onExpand={(st) => setHidden((h) => h.filter((x) => x !== st))}
            onShowMore={(st) => setShown((m) => ({ ...m, [st]: (m[st] ?? PAGE) + PAGE }))} />
          : file.isError ? <LoadError what="this table" table onRetry={() => void file.refetch()} />
          : fixture ? <RowOpsContext.Provider value={rowOps}><FixturePageTable openRowId={open} settingsKey="page:tracker" key={key} bulkTable="ceTrack" onBulkAction={bulk.onBulkAction} onRowClick={(r: { id: string }) => { setVisaAsk(0); setPayAsk(0); setOpen(r.id); }} onViewRows={(rs: { id: string }[]) => setViewIds(rs.map((r) => String(r.id)))} fixture={fixture} query={query} onClearSearch={() => setQuery('')} page={page} onPageChange={setPage} {...ctl.tableProps} /></RowOpsContext.Provider>
          : <DataTable variant="page" loading columns={LOADING_COLUMNS} rows={[]} />}
      </PaxCard>
      {ctl.overlays}
      {open ? <ParticipantPeek program={program} id={open} ids={layout === 'kanban' ? (board.data as unknown as KanbanFile | undefined)?.cards.map((c) => c.id) ?? [] : viewIds ?? fixture?.rows.map((r) => String(r.id)) ?? []} onChange={(i) => { setVisaAsk(0); setPayAsk(0); setOpen(i); }} onClose={() => { setVisaAsk(0); setPayAsk(0); setOpen(null); }} focusVisa={visaAsk} focusPayments={payAsk} focusPlacements={plAsk} /> : null}
      {bulk.overlay}
      {plMore ? <PlacementMore anchor={plMore.anchor} onClose={() => setPlMore(null)} onPick={() => { const byId = new Map((fixture?.rows ?? []).map((r) => [String(r.id), r])); openAssign(program, plMore.ids.flatMap((id) => { const r = byId.get(id); const pv = r?.cells.find((c) => c.k === 'pl')?.pv as PlView | undefined; return r && pv ? [{ id, name: String((r.cells[0] as Cell).name ?? (r.cells[0] as Cell).a ?? ''), pv }] : []; }), plMore.clear); }} /> : null}
      {pick ? <PickerPopover anchor={pick.anchor} search="Search employees…" onClose={() => setPick(null)}
        items={EMPLOYEES.map((o) => ({ value: o, content: <><Avatar name={o} size={22} /><span className="flex-1 truncate">{o}</span>{cur(pick.id) === o ? <Icon name="v:tickCircle" size={16} color="var(--c-primary-1000)" /> : null}</> }))}
        footer={cur(pick.id) ? { label: 'Clear Selection', value: '' } : undefined}
        onPick={(v) => { const { id, name } = pick; const prev = editPax(program, id, { assigned: v }); setToast(v ? `Assigned to ${v}` : 'Unassigned'); setUndo(() => () => restorePax(program, id, prev)); void name; }} /> : null}
      {ask ? <Shell title={`Move ${ask.name} to ${ask.to}?`} icon="m" onClose={() => setAsk(null)} actions={[{ label: 'Cancel' }, { label: 'Move anyway', variant: 'primary', onClick: () => { doMove(ask.code, ask.name, ask.to, true); } }]}>
        <div className="flex items-start gap-3 rounded-xl bg-yellow-100 text-yellow-800 p-3 mb-3"><Icon name="v:info" size={20} color="#C27803" /><div className="text-sm">{ask.missing.length} step{ask.missing.length > 1 ? 's are' : ' is'} not complete yet. The participant can still be moved — the steps stay open in their stage.</div></div>
        <ul className="flex flex-col gap-2">{ask.missing.map(([s, x]) => <li key={s + x} className="flex items-center gap-2 text-sm"><span className="w-5 h-5 rounded-full border-2 border-grey-300" /><span className="text-grey-1000">{x}</span><span className="pill !h-6 !px-2 !text-[11px] bg-primary-100 text-primary-1000 ml-auto">{s}</span></li>)}</ul>
      </Shell> : null}
      {moveToast ? <StatusToast kind="move" message={moveToast.message} onUndo={() => moveToast.undo()} onClose={() => setMoveToast(null)} /> : null}
      {toast ? <Toast message={toast} open autoClose onUndo={undo ?? undefined} onClose={() => { setToast(null); setUndo(null); }} /> : null}
    </ListPage>
  );
};

/** `#tracker` — `paxPage('ceTrack')`, Active view: stage tabs with counts, then Completed / Exited (13 Dec; Archived = Filter panel field) (v1.1.0), Table / Kanban switch, every participant of Travel in Turkey (Profile stage first) with the Participant status column and the Preview + ⋮ actions. */
export const Default = () => <Page view="Active" />;
/** Completed tab (v1.1.0): the 6 completed participants. */
export const Completed = () => <Page view="Completed" />;
/** Exited tab (9 Dec): opens on the Pending sub-tab (Active participants with a withdrawal request); Confirmed = the exited participants, status tag with the reason. */
export const Exited = () => <Page view="Exited" />;

