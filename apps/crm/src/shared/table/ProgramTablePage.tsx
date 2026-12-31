import { openColumnSettings } from './useColumnSettings';
import { RowOpsContext, removedScope } from './cells';
import { editRec, useRecEdits } from './fc';
import { UploadDialog, type UploadResult } from '@/components/organisms/UploadDialog';
import type { DocumentStatus } from '@/components/organisms/DataTable/cells/DocumentCell';
import { toast as showToast } from '@crm/shared/toast/toast';
import { useEffect, useMemo, useState } from 'react';
import { ListPage } from '@/components/templates/ListPage';
import { ProgramSwitcher } from '@/components/molecules/ProgramSwitcher';
import { StatCardGroup } from '@/components/molecules/StatCard';
import { Toast } from '@/components/molecules/Toast';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { DataTable } from '@/components/organisms/DataTable';
import { Tabs } from '@/components/molecules/Tabs';
import { PaxCard, FixturePageTable } from './PaxCard';
import { LOADING_COLUMNS } from './useTableFixture';
import { SubRowsContext, SaSubTable, type SubRowsFile } from './SaSubRows';
import { LoadError } from '@crm/shared/states/LoadError';
import { useProgram } from '@crm/shared/program/useProgram';
import { useVisaRecords } from '@crm/shared/visa/store';
import { withVisa } from '@crm/shared/visa/CeVisaCell';
import { useResource, type ResourceKey } from '@crm/data';
import type { TableFixture } from './cells';
import { ParticipantPeek } from '@crm/shared/profile/ParticipantPeek';
import { AppPeek } from '@crm/shared/profile/AppPeek';
import { SaPeek } from '@crm/shared/profile/SaPeek';
import { SaReviewLayer, useSaDecisions } from '@crm/shared/profile/saReview';
import { usePaxChanges } from '@crm/shared/status/paxStatus';
import { fixtureModel, useBulk, useEveryProgram } from './useBulkActions';
import { usePlEdits, withPlacements, openAssign, type PlView } from '@crm/shared/placements/status';
import { PlacementMore } from '@crm/shared/placements/PlacementMore';
import { useTableControls, type ControlsSpec } from './useTableControls';

type Cell = Record<string, unknown>;
const txt = (c: Cell | undefined) => String(c?.name ?? c?.t ?? c?.v ?? (c?.k === 'two' ? c.a : '') ?? '').toLowerCase();
const SA_TABS = ['All', 'Pending review', 'Preparing', 'Submitted', 'Offer received', 'Offer accepted', 'Confirmed', 'Enrolled', 'Closed'];
/** The bulk bar variant of each table page (`bulkbar` in the prototype). */
const BULK_TABLE: Record<string, 'ceApps' | 'cePlace' | 'ceDocs' | 'saDocs' | 'saApps' | undefined> = { applications: 'ceApps', placements: 'cePlace', documents: 'ceDocs', 'sa/documents': 'saDocs', 'sa/applications': 'saApps' };
export const programSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** The prototype's search on the participant tables (`paxRows`): name, code, email and phone. */
export const matchingParticipants = (fx: TableFixture, query: string, withPhone = true): TableFixture => {
  const q = query.trim().toLowerCase();
  if (!q) return fx;
  return { ...fx, rows: fx.rows.filter((r) => [txt(r.cells[0]), String((r.cells[0] as Cell).sub ?? ((r.cells[0] as Cell).k === 'two' ? (r.cells[0] as Cell).b : '') ?? '').toLowerCase(), txt(r.cells[1]), ...(withPhone ? [txt(r.cells[2])] : [])].some((v) => v.includes(q))) } as TableFixture;
};

/** Gives each `satog` cell its row id, so the chevron knows which student it opens. */
const withRowIds = (fx: TableFixture, on: boolean): TableFixture => (on ? { ...fx, rows: fx.rows.map((r) => ({ ...r, cells: r.cells.map((c) => (c.k === 'satog' ? { ...c, rid: r.id } : c)) })) } as TableFixture : fx);

/** Counts of an application-status column (`k:'app'` cells carry "…, status <name> — change") for the Applications stat cards. */
export const countStatuses = (fx: TableFixture, label: string): Record<string, number> => {
  const i = fx.cols.findIndex((c) => (c as { label?: string }).label === label);
  const out: Record<string, number> = {};
  if (i < 0) return out;
  for (const r of fx.rows) { const m = /status (.+?) —/.exec(String((r.cells[i] as Cell | undefined)?.a ?? '')); if (m) out[m[1]] = (out[m[1]] ?? 0) + 1; }
  return out;
};

/**
 * A Cultural Exchange page that is one participant table per program (`paxPage`: Placements, Documents): the program switcher in the status bar, search,
 * and the program's every row read from `<resource>__<program>`. Changing the program loads that program's file and starts on page 1 with an empty search.
 */
/** The Applications rows as last listed this session: All Participants' Previous / Next follow them; before that it walks all 3,000 applications (prototype `VIS.ceApps`). */
let appView: string[] | null = null;
const ALL_APPS = Array.from({ length: 3000 }, (_, i) => `CA${i}`);

export function ProgramTablePage({ route, resource, countKey, controls, list, statusLabel, statCards, searchPhone = true, scope = 'ce', docStats, legend, showAdd, saStatus }: {
  route: string; resource: string; countKey: string;
  /** What the Filter panel and the Group by menu offer. */
  controls: ControlsSpec;
  /** The Applications pages: list toolbar with Add, dashboard toggle in the status bar (the participants toolbar otherwise). */
  list?: boolean;
  /** Applications only: the status column and the four stat cards [label, status value] shown when the dashboard toggle is on. */
  statusLabel?: string; statCards?: [string, string][];
  /** Placements / Documents search phone too (`paxRows`); Applications / All Participants do not (`tRows`). */
  searchPhone?: boolean;
  /** Which module's programs: Cultural Exchange (default) or Study Abroad (adds "All programs"). */
  scope?: 'ce' | 'sa';
  /** Study Abroad Documents: four always-open stat cards counting the documents the program requires (Pending, Approved, Rejected, Not uploaded). */
  docStats?: boolean;
  /** Study Abroad Documents: the "Required by the program" key under the toolbar. */
  legend?: boolean;
  /** Study Abroad Applications: the status tabs (ids per tab come with the file as `tabs`) and the four stat cards (`stats`), as `pgSaApps`. */
  saStatus?: boolean;
  /** Overrides the toolbar's Add button (default: only on the list pages). */
  showAdd?: boolean;
}) {
  const { programs, program, counts, defaultProgram, setProgram, setDefault } = useProgram(scope, countKey);
  const [toast, setToast] = useState<string | null>(null);
  const [query, setQueryRaw] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [viewIds, setViewIds] = useState<string[] | null>(null) /* the rows as the table lists them (filters, sort): Previous / Next follow it */;
  const peek = scope === 'ce' && (route === 'placements' || route === 'documents') /* the rows are the participants of `ce-profiles__<program>` */;
  const saPeek = scope === 'sa' && (route === 'sa/applications' || route === 'sa/documents') /* the rows are the students of `sa-profiles__apps` */;
  const appPeek = scope === 'ce' && (route === 'applications' || route === 'all-participants') /* the rows are the application records of `ce-app-profiles__<program>` */;
  useEffect(() => { if (route === 'applications' && scope === 'ce' && viewIds) appView = viewIds; }, [route, scope, viewIds]);
  const [req, setReq] = useState<{ id: string; school?: string } | null>(null) /* the review peek (`saPeek`) */;
  const dec = useSaDecisions();
  const reviewing = saStatus && route === 'sa/applications';
  useEffect(() => {
    if (!reviewing) return;
    const on = (e: Event) => { setOpen(null); setReq({ id: (e as CustomEvent<{ id: string }>).detail.id }); };
    window.addEventListener('sa-review', on);
    return () => window.removeEventListener('sa-review', on);
  }, [reviewing]);
  const [page, setPage] = useState(1);
  const [tab, setTab] = useState('All');
  const [statsOpen, setStatsOpen] = useState(false);
  const [statsTouched, setStatsTouched] = useState(false) /* Documents opens with its stat cards showing (`S.collapsed` is unset); the toggle then closes them */;
  const setQuery = (q: string) => { setQueryRaw(q); setPage(1); } /* a new search starts on page 1, as the prototype does */;
  const file = useResource(`${resource}__${programSlug(program)}` as ResourceKey);
  const raw = file.data as unknown as TableFixture | undefined;
  const hasVisa = !!raw?.cols.some((c) => (c as { label?: string }).label === 'Visa status') && scope === 'ce';
  const visas = useVisaRecords(program, hasVisa);
  const plEdits = usePlEdits(program);
  const data = useMemo(() => (raw ? (withPlacements(hasVisa ? (withVisa(raw, visas) as TableFixture) : raw, scope === 'ce' ? plEdits : {}) as TableFixture) : raw), [raw, hasVisa, visas, plEdits, scope]);
  const [plAsk, setPlAsk] = useState(0);
  const [plMore, setPlMore] = useState<{ anchor: HTMLElement; ids: string[]; clear: () => void } | null>(null) /* bulk More → Assign placements (prototype `paxMore`) */;
  const [visaAsk, setVisaAsk] = useState(0);
  const [openSubs, setOpenSubs] = useState<Set<string>>(() => new Set());
  const toggleSub = (id: string) => setOpenSubs((o) => { const n = new Set(o); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const subFile = useResource(`sa-subrows__${programSlug(program)}` as ResourceKey, { enabled: !!saStatus }).data as unknown as SubRowsFile | undefined;
  const tabIds0 = (data as unknown as { tabs?: Record<string, string[]> } | undefined)?.tabs;
  const decided = Object.keys(dec);
  /* a decision moves the student: Pending review loses it, an approval keeps the school tabs, a rejection closes every school application (Closed gains it) */
  const tabIds = useMemo(() => {
    if (!tabIds0 || !decided.length) return tabIds0;
    const t = { ...tabIds0 }, gone = new Set(decided);
    t['Pending review'] = (t['Pending review'] ?? []).filter((id) => !gone.has(id));
    const rej = decided.filter((id) => dec[id].status === 'Rejected' && !(t['Closed'] ?? []).includes(id));
    if (rej.length) t['Closed'] = [...(t['Closed'] ?? []), ...rej];
    return t;
  }, [tabIds0, dec]); // eslint-disable-line react-hooks/exhaustive-deps
  const byTab = useMemo(() => {
    if (!data || !saStatus || !tabIds || tab === 'All' || !tabIds[tab]) return data;
    const by = new Map(data.rows.map((r) => [r.id, r]));
    return { ...data, rows: tabIds[tab].map((id) => by.get(id)).filter(Boolean) } as unknown as TableFixture;
  }, [data, saStatus, tabIds, tab]);
  /* participants deleted from this program in this session leave every table of it (prototype `pstDo` delete) */
  const paxChanges = usePaxChanges(scope === 'ce' ? program : '');
  const gone = useMemo(() => new Set(Object.values(paxChanges).filter((r) => r.deleted).map((r) => r.id)), [paxChanges]);
  const withDecisions = useMemo(() => {
    if (!byTab) return byTab;
    let t = byTab;
    if (gone.size) t = { ...t, rows: t.rows.filter((r) => !gone.has(String(r.id))) } as unknown as TableFixture;
    if (!decided.length) return t;
    const ci = t.cols.findIndex((c) => (c as { label?: string }).label === 'Application status');
    if (ci < 0) return t;
    const PILL = { Approved: 'pill !h-7 bg-green-100 text-green-700', Rejected: 'pill !h-7 bg-red-100 text-red-600' } as const;
    return { ...t, rows: t.rows.map((r) => { const d = dec[String(r.id)]; if (!d) return r; const cells = r.cells.slice(); cells[ci] = { k: 'pill', t: d.status, cls: PILL[d.status], ico: '' } as never; return { ...r, cells }; }) } as unknown as TableFixture;
  }, [byTab, dec, gone]); // eslint-disable-line react-hooks/exhaustive-deps
  const fixture = useMemo(() => (withDecisions ? withRowIds(matchingParticipants(withDecisions, query, searchPhone), !!saStatus) : undefined), [withDecisions, query, searchPhone]);
  const ctl = useTableControls(data, controls);
  /* Documents: the stat cards follow the rows deleted and the document statuses changed in this session */
  const removedRows = useRecEdits(removedScope());
  const docEdits = useRecEdits(`doc:#${route}`);
  const [upload, setUpload] = useState<{ ids: string[]; clear: () => void } | null>(null) /* bulk "Upload document" (prototype `uploadDlg`) */;
  const stats = useMemo(() => {
    if (data && saStatus) {
      const st = [...((data as unknown as { stats?: number[] }).stats ?? [])];
      if (decided.length && tabIds0 && tabIds) st[0] = (st[0] ?? 0) - ((tabIds0['Pending review']?.length ?? 0) - (tabIds['Pending review']?.length ?? 0));
      return <StatCardGroup items={[['Pending review', 'STUDENTS'], ['School applications', 'OPEN'], ['Offers waiting', 'APPLICATIONS'], ['Enrolled', 'STUDENTS']].map(([label, unit], i) => ({ label, value: String(st[i] ?? 0), unit }))} />;
    }
    if (data && docStats) {
      const n: Record<string, number> = {};
      data.cols.forEach((c, i) => {
        if (!String((c as { dot?: string }).dot).includes('secondary')) return;
        for (const r of data.rows) {
          if (removedRows[String(r.id)]?.gone) continue;
          const m = /^(.+?): (.+?)\. Show/.exec(String((r.cells[i] as Cell | undefined)?.a ?? ''));
          if (!m) continue;
          const s = (docEdits[String(r.id)]?.[m[1]] as { s: string } | undefined)?.s ?? m[2];
          n[s] = (n[s] ?? 0) + 1;
        }
      });
      return <StatCardGroup items={['Pending', 'Approved', 'Rejected', 'Not uploaded'].map((label) => ({ label, value: String(n[label] ?? 0), unit: 'DOCUMENTS' }))} />;
    }
    if (!data || !statCards || !statusLabel) return undefined;
    const n = countStatuses(data, statusLabel);
    return <StatCardGroup items={statCards.map(([label, v]) => ({ label, value: String(n[v] ?? 0), unit: 'APPLICATIONS' }))} />;
  }, [data, statCards, statusLabel, docStats, saStatus, dec, removedRows, docEdits]); // eslint-disable-line react-hooks/exhaustive-deps
  const rowOps = useMemo(() => ({ ...(route === 'sa/documents' ? { delScope: 'rm:#sa/applications' } : {}), preview: (id: string) => { setVisaAsk(0); setPlAsk(0); setOpen(id); }, visa: (id: string) => { setVisaAsk((n) => n + 1); setOpen(id); }, placement: (id: string) => { setVisaAsk(0); setPlAsk((n) => n + 1); setOpen(id); }, ...(saPeek ? { view: (id: string) => { window.location.hash = `#sa/profile/${encodeURIComponent(id)}`; } } : {}) }), [saPeek]);
  const bulkName = BULK_TABLE[route] ?? (route === 'all-participants' ? 'ceAll' : undefined);
  const every = useEveryProgram(route.startsWith('sa/') ? undefined : bulkName, programs, counts);
  const bulk = useBulk({
    model: bulkName ? fixtureModel(bulkName, (route.startsWith('sa/') ? fixture : withDecisions) ?? undefined, removedRows, route.startsWith('sa/') ? undefined : program, every) : null,
    view: viewIds, onUpload: (ids, clear) => setUpload({ ids, clear }),
    onMore: bulkName === 'cePlace' ? (ids, clear) => setPlMore({ anchor: [...document.querySelectorAll<HTMLElement>('#bulkbar button[aria-label="More"]')].pop()!, ids, clear }) : undefined,
  });
  /* the one chosen student and its required documents, as the upload dialog lists them */
  const upRow = upload?.ids.length === 1 ? data?.rows.find((r) => String(r.id) === upload.ids[0]) : undefined;
  const up0 = upRow?.cells[0] as Cell | undefined;
  const upName = String(up0?.a ?? up0?.name ?? '');
  const upDocs = upRow ? upRow.cells.flatMap((c) => { const m = /^(.+?): (.+?)\. Show/.exec(String((c as Cell).a ?? '')); return m ? [{ name: m[1], status: ((docEdits[String(upRow.id)]?.[m[1]] as { s: DocumentStatus } | undefined)?.s ?? m[2]) as DocumentStatus }] : []; }) : [];
  const uploaded = (r: UploadResult) => {
    if (!upload) return;
    const { ids, clear } = upload, n = ids.length, first = upName.split(' ')[0];
    const who = n === 1 ? (r.privacy === 'Visible' ? `visible to ${first}` : 'internal only') : r.privacy === 'Visible' ? 'visible to students' : 'internal only';
    const undo = r.other ? [] : ids.map((id) => editRec(`doc:#${route}`, id, r.document, { s: 'Approved' }));
    setUpload(null);
    if (n > 1) clear() /* the prototype keeps a single chosen row */;
    showToast(r.other ? `${r.document} uploaded${n === 1 ? '' : ` for ${n} participants`} · ${who}` : `${r.document} uploaded for ${n === 1 ? first : `${n} participants`}`, () => undo.forEach((u) => u()));
  };
  return (
    <ListPage route={route} stats={stats} statsOpen={docStats ? statsOpen || !statsTouched : statsOpen} onToggleStats={() => { if (docStats && !statsTouched) { setStatsTouched(true); setStatsOpen(false); } else setStatsOpen((o) => !o); }} dashboardToggle={docStats ? false : list} chips={<ProgramSwitcher programs={programs} value={program} counts={counts} defaultProgram={defaultProgram} onDefaultChange={setDefault} onApplied={setToast}
      onChange={(p) => { setOpen(null); setProgram(p); setPage(1); setQueryRaw(''); ctl.reset(); }} />}>
      <PaxCard>
        <TableToolbar variant={list || docStats ? 'list' : 'participants'} addLabel={list ? 'Add' : ''} showAdd={showAdd ?? !!list} onAdd={() => showToast('Add Participants — not part of this flow')} query={query} onQueryChange={setQuery} onClearSearch={() => setQuery('')} {...ctl.toolbar} onSettings={() => openColumnSettings(`page:${route}`)} />
        {saStatus ? <Tabs tabs={SA_TABS.map((t) => ({ label: t, count: t === 'All' ? data?.rows.length : tabIds?.[t]?.length }))} value={tab} onChange={(t) => { setTab(t); setPage(1); }} /> : null}
        {legend ? <div className="flex items-center gap-4 text-xs text-grey-600 px-6 pt-1 pb-3"><span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-secondary-1000"></span>Required by the program</span></div> : null}
        {saStatus && tab !== 'All' ? <div className="px-6 pb-2 -mt-1 text-sm text-grey-600">{tab === 'Pending review' ? 'Students waiting for the agency to review their application · oldest first' : <>Showing students with a school application in <b className="font-medium text-grey-900">{tab}</b> · only those applications are listed</>}</div> : null}
        {file.isError ? <LoadError what="this table" table onRetry={() => void file.refetch()} />
          : fixture ? <SubRowsContext.Provider value={{ open: openSubs, toggle: toggleSub }}><RowOpsContext.Provider value={rowOps}><FixturePageTable settingsKey={`page:${route}`} key={program} openRowId={peek || appPeek || saPeek ? open : undefined} bulkTable={BULK_TABLE[route]} onBulkAction={bulk.onBulkAction} onRowClick={peek || appPeek || saPeek ? (r: { id: string }) => setOpen(r.id) : undefined} onViewRows={peek || appPeek || saPeek || bulkName ? (rs: { id: string }[]) => setViewIds(rs.map((r) => String(r.id))) : undefined} fixture={fixture} renderSubRows={saStatus && subFile ? (row: { id: string }, span: number) => (openSubs.has(row.id) ? <SaSubTable studentId={row.id} file={subFile} span={span} /> : null) : undefined} query={query} onClearSearch={() => setQuery('')} page={page} onPageChange={setPage} {...ctl.tableProps} /></RowOpsContext.Provider></SubRowsContext.Provider>
          : <DataTable variant="page" loading columns={LOADING_COLUMNS} rows={[]} />}
      </PaxCard>
      {ctl.overlays}
      {bulk.overlay}
      {plMore ? <PlacementMore anchor={plMore.anchor} onClose={() => setPlMore(null)} onPick={() => { const byId = new Map((data?.rows ?? []).map((r) => [String(r.id), r])); openAssign(program, plMore.ids.flatMap((id) => { const r = byId.get(id); const pv = r?.cells.find((c) => c.k === 'pl')?.pv as PlView | undefined; return r && pv ? [{ id, name: String((r.cells[0] as Cell).name ?? (r.cells[0] as Cell).a ?? ''), pv }] : []; }), plMore.clear); }} /> : null}
      {upload ? <UploadDialog participant={upload.ids.length === 1 ? upName : undefined} count={upload.ids.length > 1 ? upload.ids.length : undefined} documents={upDocs} onClose={() => setUpload(null)} onUpload={uploaded} /> : null}
      {saPeek && open ? <SaPeek source="apps" id={open} ids={viewIds ?? fixture?.rows.map((r) => String(r.id)) ?? []} onChange={setOpen} onClose={() => setOpen(null)} onReview={reviewing ? (id, u) => { setOpen(null); setReq({ id, school: u }); } : undefined} /> : null}
      {reviewing ? <SaReviewLayer listIds={viewIds ?? fixture?.rows.map((r) => String(r.id)) ?? []} request={req} onClose={() => setReq(null)} /> : null}
      {appPeek && open ? <AppPeek program={program} id={open} ids={route === 'all-participants' ? appView ?? ALL_APPS : viewIds ?? fixture?.rows.map((r) => String(r.id)) ?? []} onChange={setOpen} onClose={() => setOpen(null)} /> : null}
      {peek && open ? <ParticipantPeek program={program} id={open} ids={viewIds ?? fixture?.rows.map((r) => String(r.id)) ?? []} onChange={(i) => { setVisaAsk(0); setOpen(i); }} onClose={() => { setVisaAsk(0); setOpen(null); }} focusVisa={visaAsk} focusPlacements={plAsk} /> : null}
      {toast ? <Toast message={toast} open autoClose onClose={() => setToast(null)} /> : null}
    </ListPage>
  );
}
