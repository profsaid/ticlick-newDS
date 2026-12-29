// Page `SaTracker` — one component per state; ../routes.ts says which one each route renders.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ListPage } from '@/components/templates/ListPage';
import { ProgramSwitcher } from '@/components/molecules/ProgramSwitcher';
import { DropdownMenu, type DropdownOption } from '@/components/molecules/DropdownMenu';
import { TrackerStatusTabs } from '@/components/organisms/TrackerStatusTabs';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { DataTable } from '@/components/organisms/DataTable';
import { PaxCard, FixturePageTable } from '@crm/shared/table/PaxCard';
import { LOADING_COLUMNS } from '@crm/shared/table/useTableFixture';
import { LoadError } from '@crm/shared/states/LoadError';
import { useProgram } from '@crm/shared/program/useProgram';
import { SaPeek } from '@crm/shared/profile/SaPeek';
import { SaReviewLayer } from '@crm/shared/profile/saReview';
import { useTableControls } from '@crm/shared/table/useTableControls';
import { SA_CONTROLS } from '@crm/shared/table/controls';
import { useLedger, ledgerOf } from '@crm/shared/ledger/store';
import { openRefund } from '@crm/shared/ledger/LedgerHost';
import { toast } from '@crm/shared/toast/toast';
import { change, moveBack, prevStage, stageToast, useTracker, viewHandlers } from '../tracker/store';
import { STAGE_TABS, TAB_ICON, trackerFixture, type Acts } from '../tracker/columns';
import { AP_FLOW, AP_HELP, AP_HEX, apStatus, byStudent, inTab, nextOf, prepReady, stageName, stagesOf, step, type SaRec } from '../tracker/model';
import { TrackerDialog, type DialogState } from '../tracker/dialogs';

/** A student won a place: another application of theirs can't come back (`UA_WON`). */
const WON = ['Offer accepted', 'Confirmed', 'Enrolled'];
const PER_PAGE = 25;
/** The icons of the application status menu (`apIco`). */
const AP_PATHS: Record<string, string[]> = {
  tick: ['M12 22C17.5 22 22 17.5 22 12C22 6.5 17.5 2 12 2C6.5 2 2 6.5 2 12C2 17.5 6.5 22 12 22Z', 'M7.75 12L10.58 14.83L16.25 9.17'],
};
const AP_ICON: Record<string, string> = { 'In progress': 'vx:clock', 'Under review': 'vx:clock', Returned: 'vx:rotate-left', 'Returned to partner': 'vx:rotate-left' };
const AP_VERB: Record<string, string> = { Returned: 'Return', Approved: 'Approve', 'Returned to partner': 'Return to partner' };

/** `#sa/tracker` — `trackPage` for Study Abroad: program switcher, All / the stage tabs / Completed / Exited (Pending · Confirmed), the columns of each tab, the stage actions and their dialogs. */
export const Default = () => {
  const { programs, program: chosen, counts, defaultProgram, setProgram, setDefault } = useProgram('sa', 'saSch') /* the prototype counts the university applications */;
  /* the Tracker is one program at a time */
  const list = useMemo(() => programs.filter((p) => p !== 'All programs'), [programs]);
  const program = chosen === 'All programs' ? list[0] ?? 'Engineering in Germany' : chosen;
  const nav = useNavigate();
  const { data, version, isError, refetch } = useTracker(program);
  const { version: ledgerVersion } = useLedger();
  const [tab, setTab] = useState('Shortlist');
  const [pendPick, setPend] = useState<boolean | null>(null);
  const [query, setQueryRaw] = useState('');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<string | null>(null);
  const [viewIds, setViewIds] = useState<string[] | null>(null);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [menu, setMenu] = useState<{ id: string; anchor: HTMLElement } | null>(null);
  const [apMenu, setApMenu] = useState<{ id: string; anchor: HTMLElement } | null>(null);
  const [review, setReview] = useState<{ id: string; school?: string } | null>(null);
  const [mark, setMark] = useState<string | null>(null);
  const setQuery = (q: string) => { setQueryRaw(q); setPage(1); };

  const rows = useMemo(() => (data ? data.rows.filter((r) => !(r.pst === 'Exited' && r.arch)) : []), [data]);
  const shown = data ? { ...data, rows } : undefined;
  const pending = rows.filter((r) => r.pst === 'Active' && r.wreq).length;
  const pend = tab === 'Exited' && (pendPick ?? pending > 0);
  const n = (t: string) => rows.filter((r) => inTab(r, t)).length;

  const byId = (id: string) => data!.rows.find((r) => r.id === id)!;
  const go = (t: string) => { setOpen(null); setMenu(null); setPage(1); setPend(null); setTab(t); };

  const act = (r: SaRec, key: string) => {
    const d = (kind: DialogState['kind'], o: Partial<DialogState> = {}) => setDialog({ kind, id: r.id, ...o });
    const quick = (patch: Partial<SaRec>, message: string) => { const before = { ...r }; const undo = change(program, r.id, { ...patch, upd: 'Just now' }); stageToast(program, message, undo, [before]); };
    const next = nextOf(r, data!.hidden);
    switch (key) {
      case 'review': if (r.studentId) setReview({ id: r.studentId, school: r.id }); break;
      case 'accept': quick({ stg: 'Preparing', status: 'Preparing', detail: 'Collecting documents', ss: 'In progress' }, `${r.name}: moved to Preparing stage`); break;
      case 'next': quick({ stg: next!, ss: '' }, `${r.name}: moved to ${stageName(next!)} stage`); break;
      case 'rejoin': {
        const other = data!.rows.find((y) => y.id !== r.id && y.name === r.name && (y.pst === 'Completed' || (y.pst === 'Active' && (WON.includes(y.status) || STAGE_TABS.indexOf(y.stg) >= STAGE_TABS.indexOf('Deposit')))));
        if (other) { toast(`Can't rejoin: ${r.name} has already accepted ${other.school}. Exit that application first.`); break; }
        const back = r.xs || r.stg;
        quick({ pst: 'Active', status: r.was && r.was !== 'Closed' ? r.was : 'Submitted', stg: back, xr: '', closedOn: '' }, `${r.name}: back in ${stageName(back)}`);
        break;
      }
      /* the commission invoice and payment drawers are not ported */
      case 'invoice': case 'pay': break;
      case 'wAccept': d('exit', { reason: 'Withdrawn by student' }); break;
      case 'visaNew': d('visa', { reason: 'new' }); break;
      default: d(key as DialogState['kind']);
    }
  };

  const card = (r: SaRec) => { if (r.studentId) setOpen(r.studentId); };
  const acts: Acts = {
    step: act,
    menu: (r, anchor) => setMenu({ id: r.id, anchor }),
    card,
    review: (r) => { if (r.studentId) setReview({ id: r.studentId, school: r.id }); },
    appMenu: (r, anchor) => setApMenu({ id: r.id, anchor }),
    assign: (r, v) => { const undo = change(program, r.id, { assigned: v, upd: 'Just now' }); toast(v ? `Assigned to ${v}` : 'Unassigned', undo); },
    flight: (r) => setDialog({ kind: 'flight', id: r.id }),
    setDoc: (r, doc, nv, message) => {
      const undos = data!.rows.filter((x) => x.studentId === r.studentId).map((x) => change(program, x.id, (y) => { y.docs = { ...y.docs, [doc]: { ...y.docs?.[doc], s: nv.s, why: nv.why, at: nv.s === 'Approved' ? 'Today' : undefined } }; }));
      toast(message, () => undos.reverse().forEach((u) => u()));
    },
  };

  const fixture = shown ? trackerFixture(shown, tab, pend, query, acts) : undefined;
  const ctl = useTableControls(fixture, SA_CONTROLS.tracker);

  /* "View in <stage>" of a stage toast: that tab, the row's page, the row marked */
  const latest = useRef({ data, query, tab });
  latest.current = { data, query, tab };
  useEffect(() => {
    viewHandlers.current = (id) => {
      const f = latest.current.data; if (!f) return;
      const r = f.rows.find((x) => x.id === id); if (!r) return;
      const t = r.pst === 'Active' ? r.stg : r.pst;
      const at = byStudent(f.rows.filter((x) => inTab(x, t))).findIndex((x) => x.id === id);
      if (at < 0 || latest.current.query.trim()) { toast('The application is hidden by the current search or filters'); return; }
      setOpen(null); setPend(false); setTab(t); setPage(Math.floor(at / PER_PAGE) + 1); setMark(id);
    };
    return () => { viewHandlers.current = undefined; };
  }, []);
  useEffect(() => {
    if (!mark) return undefined;
    const t = window.setTimeout(() => {
      const tr = document.querySelector(`tbody tr[data-id="${mark}"]`);
      tr?.scrollIntoView({ block: 'center' }); tr?.classList.add('sa-hl');
      window.setTimeout(() => { tr?.classList.remove('sa-hl'); setMark(null); }, 1200);
    }, 60);
    return () => window.clearTimeout(t);
  }, [mark]);

  /* the ⋮ menu of a row, in the prototype's order */
  const menuItems = (r: SaRec): Array<DropdownOption & { run: () => void }> => {
    const f = data!;
    const out: Array<DropdownOption & { run: () => void }> = [];
    const add = (label: string, icon: string, run: () => void, danger?: boolean) => out.push({ label, icon, run, danger });
    const s = step(r, f.docs, f.hidden), next = nextOf(r, f.hidden), prev = prevStage(program, r, stagesOf(r, f.hidden));
    if (r.pst === 'Active' && r.stg === 'Commission' && r.invs?.length && r.invs.every((x) => x.paid || x.void)) add('Move to Completed', 'v:chevR', () => act(r, 'done'));
    if (r.pst === 'Active' && r.stg === 'Preparing' && !prepReady(r, f.docs).ok) add('Move anyway', 'v:chevR', () => setDialog({ kind: 'anyway', id: r.id }));
    if (r.pst === 'Active' && s?.more && r.stg !== 'Preparing' && next) add(`Move to ${stageName(next)}`, 'v:chevR', () => act(r, 'next'));
    if (prev) add(`Undo move to ${r.pst === 'Completed' ? 'Completed' : stageName(r.stg)}`, 'v:chevL', () => setDialog({ kind: 'undo', id: r.id, to: prev }));
    if (r.pst === 'Exited') {
      add('Rejoin', 'vx:rotate-left', () => act(r, 'rejoin'));
      const lastActive = !f.rows.some((x) => x.name === r.name && x.pst === 'Active');
      if (lastActive && ledgerOf(r.id)) add('Refund', 'vx:rotate-left', () => openRefund(r.id));
      if (r.archOk) add(r.arch ? 'Unarchive' : 'Archive', 'vx:archive', () => { const undo = change(program, r.id, { arch: r.arch ? 0 : 1 }); toast(`${r.name} · ${r.school} ${r.arch ? 'unarchived' : 'archived · hidden from this list (Filter › Archived to see it)'}`, undo); });
    }
    if (r.of > 1) add('Change priority', 'vx:sort', () => setDialog({ kind: 'priority', id: r.id }));
    add('Edit details', 'v:edit', () => toast('Edit details opens the full application page — not in this prototype'));
    add('Send reminder', 'v:bell', () => toast(`Reminder sent to ${r.name} on WhatsApp`));
    add('Open documents', 'v:note', () => nav('/sa/documents'));
    if (r.pst === 'Active') add('Exit', 'vx:logout', () => setDialog({ kind: 'exit', id: r.id }), true);
    return out;
  };
  const menuRec = menu && data ? byId(menu.id) : null;
  const items = menuRec ? menuItems(menuRec) : [];
  const apRec = apMenu && data ? byId(apMenu.id) : null;
  void version; void ledgerVersion;

  return (
    <ListPage route="sa/tracker" chips={<ProgramSwitcher programs={list} value={program} counts={counts} defaultProgram={defaultProgram} onDefaultChange={setDefault} onApplied={(m) => toast(m)}
      onChange={(p) => { setOpen(null); setDialog(null); setProgram(p); setPage(1); setQueryRaw(''); setPend(null); ctl.reset(); }} />}>
      <PaxCard>
        <TrackerStatusTabs
          stages={[{ stage: 'All', count: n('All'), icon: TAB_ICON.All }, ...STAGE_TABS.filter((s) => !data?.hidden.includes(s)).map((s) => ({ stage: s, label: stageName(s), count: n(s), icon: TAB_ICON[s] }))]}
          stage={tab} view={tab === 'Completed' || tab === 'Exited' ? tab : 'Active'} counts={{ Completed: n('Completed'), Exited: n('Exited') }} pending={pending} pendingOn={pend}
          onStageChange={(t) => { ctl.reset(); go(t); }} onViewChange={(v) => { ctl.reset(); go(v); }} onPendingChange={(v) => { setPend(v); setPage(1); }} />
        <TableToolbar variant="list" addLabel="Add application" onAdd={() => toast('Add application — not part of this flow')} query={query} onQueryChange={setQuery} onClearSearch={() => setQuery('')} {...ctl.toolbar} />
        {isError ? <LoadError what="this table" table onRetry={() => void refetch()} />
          : !fixture ? <DataTable variant="page" loading columns={LOADING_COLUMNS} rows={[]} />
          : !fixture.rows.length && !query.trim() ? (
            <div className="py-16 text-center">
              <div className="text-base font-medium text-grey-1000">{`Nothing in ${stageName(tab)}`}</div>
              <div className="text-sm text-grey-600 mt-1">{tab === 'Exited' ? 'Applications that exit show here with their reason.' : tab === 'Completed' ? 'Students who joined show here.' : 'No application is in this stage right now.'}</div>
            </div>
          ) : <FixturePageTable key={`${tab}${pend}`} settingsKey={`page:sa/tracker:${tab}${pend ? ':p' : ''}`} onRowClick={(r: { id: string }) => card(byId(String(r.id)))} onViewRows={(rs: { id: string }[]) => setViewIds(rs.map((r) => String(r.id)))} fixture={fixture} query={query} onClearSearch={() => setQuery('')} page={page} onPageChange={setPage} {...ctl.tableProps} />}
      </PaxCard>
      {ctl.overlays}
      {open ? <SaPeek source="apps" id={open} ids={[...new Set((viewIds ?? []).map((i) => data?.rows.find((r) => r.id === i)?.studentId).filter((x): x is string => !!x))]} onChange={setOpen} onClose={() => setOpen(null)} /> : null}
      {menu && menuRec ? <DropdownMenu anchor={menu.anchor} open right search={false} items={items} onClose={() => setMenu(null)} onPick={(label) => { setMenu(null); items.find((x) => x.label === label)?.run(); }} /> : null}
      {apMenu && apRec ? (
        <DropdownMenu anchor={apMenu.anchor} open search={false} className="app-st" current={apStatus(apRec)}
          items={AP_FLOW.map((v) => ({ label: AP_VERB[v] ?? v, help: AP_HELP[v], svg: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={AP_HEX[v]} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0" aria-hidden="true">
              {AP_ICON[v] ? <ApPaths name={AP_ICON[v]} /> : AP_PATHS.tick.map((d) => <path key={d} d={d} />)}
            </svg>) }))}
          onClose={() => setApMenu(null)}
          onPick={(_l, i) => {
            const v = AP_FLOW[i], r = apRec;
            setApMenu(null);
            if (!v || v === apStatus(r)) return;
            const before = { ...r };
            const undo = change(program, r.id, { apS: v, appOk: v === 'Approved' ? 1 : 0, ss: v === 'Returned' ? 'Fixing' : v === 'In progress' ? 'In progress' : 'Pending review', ...(v === 'Returned' && !r.fixNote ? { fixNote: 'Sent back to fix' } : null), upd: 'Just now' });
            stageToast(program, `${r.name}: application ${v.toLowerCase()}`, undo, [before]);
          }} />
      ) : null}
      {dialog && data ? <TrackerDialog key={`${dialog.kind}:${dialog.id}`} program={program} file={data} state={dialog} onClose={() => setDialog(null)} onState={setDialog}
        onUndoMove={(r, to) => { const before = { ...r }; const from = r.pst === 'Completed' ? 'Completed' : r.stg; const undo = moveBack(program, r, to); stageToast(program, `${r.name}: move to ${stageName(from)} stage undone · back in ${stageName(to)} stage`, undo, [before]); }} /> : null}
      <SaReviewLayer listIds={[...new Set(rows.filter((r) => r.stg === 'Shortlist').map((r) => r.studentId ?? ''))]} request={review} onClose={() => setReview(null)} />
    </ListPage>
  );
};

const PATHS: Record<string, string[]> = {
  'vx:clock': ['M22 12C22 17.52 17.52 22 12 22C6.48 22 2 17.52 2 12C2 6.48 6.48 2 12 2C17.52 2 22 6.48 22 12Z', 'M15.71 15.18L12.61 13.33C12.07 13.01 11.63 12.24 11.63 11.61V7.51'],
  'vx:rotate-left': ['M9.11 5.08C9.98 4.82 10.94 4.65 12 4.65C16.79 4.65 20.67 8.53 20.67 13.32C20.67 18.11 16.79 21.99 12 21.99C7.21 21.99 3.33 18.11 3.33 13.32C3.33 11.54 3.87 9.88 4.79 8.5', 'M7.87 5.32L10.76 2', 'M7.87 5.32L11.24 7.78'],
};
const ApPaths = ({ name }: { name: string }) => <>{PATHS[name].map((d) => <path key={d} d={d} />)}</>;
