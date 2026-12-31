// Page `SaTracker` — one component per state; ../routes.ts says which one each route renders.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ListPage } from '@/components/templates/ListPage';
import { ProgramSwitcher } from '@/components/molecules/ProgramSwitcher';
import { TrackerStatusTabs } from '@/components/organisms/TrackerStatusTabs';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { DataTable } from '@/components/organisms/DataTable';
import { PaxCard, FixturePageTable } from '@crm/shared/table/PaxCard';
import { LOADING_COLUMNS } from '@crm/shared/table/useTableFixture';
import { LoadError } from '@crm/shared/states/LoadError';
import { useProgram } from '@crm/shared/program/useProgram';
import { useTableControls } from '@crm/shared/table/useTableControls';
import { trackerControls } from '@crm/shared/table/controls';
import { useLedger } from '@crm/shared/ledger/store';
import { toast } from '@crm/shared/toast/toast';
import { seeExited, takeSaRequest, useTracker, viewHandlers } from '../tracker/store';
import { STAGE_TABS, TAB_ICON, sortKeyOn, sortOf, trackerFixture, type TrackerSort } from '../tracker/columns';
import { byStudent, hasCom, inTab, stageName, type SaRec } from '../tracker/model';
import { StatusHoverCard } from '../tracker/hover';
import { usePeople } from '../tracker/people';
import { ReviewApplication } from '../tracker/review';
import { SaSideProfile } from '../tracker/side';
import { archive, markInformed } from '../tracker/bulk';
import { Icon } from '@/components/atoms/Icon';
import { AddApplication } from '../tracker/addApplication';
import { useTrackerActs } from '../tracker/useTrackerActs';

const PER_PAGE = 25;

/** `#sa/tracker` — `trackPage` for Study Abroad: program switcher, All / the stage tabs / Completed / Exited (Pending · Confirmed), the columns of each tab, the stage actions and their dialogs. */
export const Default = () => {
  const { programs, program: chosen, counts, defaultProgram, setProgram, setDefault } = useProgram('sa', 'saSch') /* the prototype counts the university applications */;
  const { counts: menuCounts } = useProgram('sa', 'saTrack') /* but its program menu counts the Study Abroad applications, "All programs" included */;
  /* the Tracker is one program at a time */
  const [sort, setSort] = useState<TrackerSort>(null);
  const list = useMemo(() => programs.filter((p) => p !== 'All programs'), [programs]);
  const program = chosen === 'All programs' ? list[0] ?? 'Engineering in Germany' : chosen;
  /* the Tracker has no "All programs" view: opening it (or picking that entry) settles the module on one program */
  useEffect(() => { if (chosen === 'All programs' && list[0]) setProgram(program); });
  const nav = useNavigate();
  const { data, version, isError, refetch } = useTracker(program);
  const { version: ledgerVersion } = useLedger();
  const [tab, setTab] = useState('Shortlist');
  const [dash, setDash] = useState(false) /* the header's dashboard button (prototype `dashBtn`): this page has no cards to show, only the button's state */;
  const [pendPick, setPend] = useState<boolean | null>(null);
  const [query, setQueryRaw] = useState('');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<{ id: string; section?: string; ids?: string[] } | null>(null);
  const people = usePeople(program);
  const [viewIds, setViewIds] = useState<string[] | null>(null);
  const [review, setReview] = useState<{ id: string; comments?: boolean } | null>(null);
  const [mark, setMark] = useState<string | null>(null);
  const setQuery = (q: string) => { setQueryRaw(q); setPage(1); };

  /* archived applications stay out unless the Filter panel's Archived field picks them */
  const [archSel, setArchSel] = useState<string[]>([]);
  const rows = useMemo(() => (data ? data.rows.filter((r) => (archSel.length ? (archSel.includes('Archived') && !!r.arch) || (archSel.includes('Not archived') && !r.arch) : !r.arch)) : []), [data, archSel]);
  const shown = data ? { ...data, rows } : undefined;
  const pending = (data?.rows ?? []).filter((r) => r.pst === 'Active' && r.wreq).length;
  const pend = tab === 'Exited' && (pendPick ?? pending > 0);
  /* the tab counts include archived applications; the Confirmed sub-tab counts what the table lists */
  const n = (t: string) => (data?.rows ?? []).filter((r) => inTab(r, t)).length;
  /* prototype `saT.wp`: the requests view until "Confirmed" is picked, and it stays that way on the other tabs */
  const [wp, setWp] = useState(true);
  if (tab === 'Exited' && wp !== pend) setWp(pend);
  const [adding, setAdding] = useState(false);
  useEffect(() => { if (tab === 'Exited' && data) seeExited(); }, [tab, data]);

  const go = (t: string) => { setOpen(null); close(); setPage(1); setPend(null); setTab(t); };

  /* the bell's name link: Exited › Pending with that application's side profile */
  useEffect(() => {
    const take = () => { const id = takeSaRequest(); if (id) { setTab('Exited'); setPend(null); setWp(true); setPage(1); setOpen({ id }); } };
    take();
    window.addEventListener('sa-tracker-request', take);
    return () => window.removeEventListener('sa-tracker-request', take);
  }, []);

  /* a status cell opens the side profile on the card of its stage */
  const card = (r: SaRec, section?: string) => setOpen({ id: r.id, section: section ?? (r.pst === 'Exited' ? 'Exit' : r.pst === 'Completed' ? (hasCom(r) ? 'Commission' : 'Join') : stageName(r.stg)) });
  const { acts, setDialog, close, layer } = useTrackerActs({ program, data, card, review: (r) => { setOpen(null); setReview({ id: r.id }); }, stepReview: (r) => setOpen({ id: r.id, ids: (data?.rows ?? []).filter((x) => x.name === r.name).sort((a, b) => a.prio - b.prio).map((x) => x.id) /* the pager walks the student's applications */ }) });
  /* Deposit, Final Offer and Exited add "Mark university informed"; Exited adds Archive (not on the requests view) */
  const bulkExtra = (ids: (string | number)[], clear: () => void) => {
    const list = (data?.rows ?? []).filter((r) => ids.includes(r.id));
    const un = list.length > 0 && list.every((r) => r.arch);
    return wp ? null : (
      <>
        <button type="button" className="bb" onClick={() => { if (markInformed(program, list)) clear(); }}><Icon name="vx:tick-circle" size={16} />Mark university informed</button>
        {tab === 'Exited' ? <button type="button" className="bb" onClick={() => { if (archive(program, data!, list, un)) clear(); }}><Icon name="vx:archive" size={16} />{un ? 'Unarchive' : 'Archive'}</button> : null}
      </>
    );
  };
  const fixture = shown ? trackerFixture(shown, tab, pend, query, acts, sort) : undefined;
  const sortKey = fixture ? sortKeyOn(fixture, sort) : null;
  const onSort = (s: { key: string | null }) => {
    if (s.key === null) { setSort(null); return; }
    const label = fixture?.cols[Number(s.key.slice(1))]?.label; if (!label) return;
    const next = sortOf(label, 1)!;
    setSort(sort && sort.field === next.field ? (sort.dir === 1 ? { ...next, dir: -1 } : null) : next);
  };
  /* an empty tab keeps the Filter fields of the last tab that had rows (the prototype reads them from the table it drew last) */
  const view = tab === 'Exited' && pend ? 'Exited pending' : tab;
  const filled = useRef<{ view: string; fixture: typeof fixture }>();
  if (fixture?.rows.length) filled.current = { view, fixture };
  const from = filled.current ?? { view, fixture };
  const controls = trackerControls(from.view, from.fixture);
  const ctl = useTableControls(fixture, controls);
  const archNow = ctl.tableProps.filters['x:Archived'] ?? [];
  if (archNow.join('|') !== archSel.join('|')) setArchSel(archNow);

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

  void version; void ledgerVersion;

  return (
    <ListPage route="sa/tracker" dashboardToggle statsOpen={dash} onToggleStats={() => setDash((d) => !d)} chips={<ProgramSwitcher programs={programs} value={program} counts={counts} menuCounts={menuCounts} defaultProgram={defaultProgram} onDefaultChange={setDefault} onApplied={(m) => toast(m)}
      onChange={(p) => { setOpen(null); close(); setProgram(p); setPage(1); setQueryRaw(''); setPend(null); ctl.reset(); }} />}>
      <PaxCard>
        <TrackerStatusTabs
          stages={[{ stage: 'All', count: n('All'), icon: TAB_ICON.All }, ...STAGE_TABS.filter((s) => !data?.hidden.includes(s)).map((s) => ({ stage: s, label: stageName(s), count: n(s), icon: TAB_ICON[s] }))]}
          stage={tab} view={tab === 'Completed' || tab === 'Exited' ? tab : 'Active'} counts={{ Completed: n('Completed'), Exited: n('Exited') }} confirmed={rows.filter((r) => inTab(r, 'Exited')).length} pending={pending} pendingOn={pend}
          onStageChange={(t) => { ctl.reset(); go(t); }} onViewChange={(v) => { ctl.reset(); go(v); }} onPendingChange={(v) => { setPend(v); setPage(1); }} />
        <TableToolbar variant="list" addLabel="Add application" onAdd={() => setAdding(true)} query={query} onQueryChange={setQuery} onClearSearch={() => setQuery('')} {...ctl.toolbar} />
        {isError ? <LoadError what="this table" table onRetry={() => void refetch()} />
          : !fixture ? <DataTable variant="page" loading columns={LOADING_COLUMNS} rows={[]} />
          : !fixture.rows.length && !query.trim() ? (
            <div className="py-16 text-center">
              <div className="text-base font-medium text-grey-1000">{`Nothing in ${stageName(tab)}`}</div>
              <div className="text-sm text-grey-600 mt-1">{tab === 'Exited' ? 'Applications that exit show here with their reason.' : tab === 'Completed' ? 'Students who joined show here.' : 'No application is in this stage right now.'}</div>
            </div>
          ) : <FixturePageTable key={`${tab}${pend}`} bulkExtra={['Deposit', 'Final Offer', 'Exited'].includes(tab) ? bulkExtra : undefined} openRowId={open?.id ?? null} settingsKey={`page:sa/tracker:${tab}${pend ? ':p' : ''}`} onRowClick={(r: { id: string }) => setOpen({ id: String(r.id) })} onViewRows={(rs: { id: string }[]) => setViewIds(rs.map((r) => String(r.id)))} fixture={fixture} presorted sort={{ key: sortKey, dir: sort?.dir ?? 1 }} onSortChange={onSort} query={query} onClearSearch={() => setQuery('')} page={page} onPageChange={setPage} {...ctl.tableProps} />}
      </PaxCard>
      {ctl.overlays}
      {adding && data ? <AddApplication program={program} onClose={() => setAdding(false)} onAdded={() => { ctl.reset(); go('All'); }} /> : null}
      {data ? <StatusHoverCard file={data} /> : null}
      {open && data && people ? <SaSideProfile program={program} file={data} people={people.people} id={open.id} ids={open.ids ?? viewIds ?? [open.id]} section={open.section} acts={acts}
        onDialog={setDialog} onReview={(r, comments) => { setOpen(null); setReview({ id: r.id, comments }); }} onChange={(id) => setOpen({ id, ids: open.ids })} onClose={() => setOpen(null)} onOpenFull={(r) => nav(`/sa/profile/${r.id}`)} /> : null}
      {layer}
      {review && data && people ? <ReviewApplication program={program} file={data} people={people.people} id={review.id} comments={review.comments} acts={acts} onDialog={setDialog} onClose={() => setReview(null)} /> : null}
    </ListPage>
  );
};
