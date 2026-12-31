/**
 * The Assign placements drawer (prototype `plPick`, 29 Dec, notes 50–52): the View Placements table (search, filters, Group by, saved views, columns)
 * with row checkboxes. Offered placements are ticked; rejected-before and Full ones can't be picked. Mounted once by the app providers.
 */
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { DrawerDialog } from '@/components/organisms/DrawerDialog';
import { DataTable } from '@/components/organisms/DataTable';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { fixtureColumns, fixtureRows, cellText, type FixtureTableRow } from '@crm/shared/table/cells';
import { useTableFixture } from '@crm/shared/table/useTableFixture';
import { useTableControls } from '@crm/shared/table/useTableControls';
import { useColumnSettings } from '@crm/shared/table/useColumnSettings';
import { LIST_CONTROLS } from '@crm/shared/table/controls';
import { LoadError } from '@crm/shared/states/LoadError';
import type { ResourceKey } from '@crm/data';
import { placementAt, usePlacementsRev } from './store';
import { assignStore, plToast, rejOf, setPlView, usePlEdits, type AssignRequest, type PlView } from './status';

export function AssignHost() {
  const req = useSyncExternalStore(assignStore.subscribe, assignStore.get);
  return req ? <AssignDrawer key={req.rows.map((r) => r.id).join()} req={req} /> : null;
}

function AssignDrawer({ req }: { req: AssignRequest }) {
  const { program, rows: ok, skip } = req;
  const one = ok.length === 1 && skip === 0, first = ok[0];
  const edits = usePlEdits(program);
  const [rej] = useState(() => (one ? rejOf(first.pv) : new Set<string>()));
  const [was] = useState(() => new Set(one && first.pv.state === 'Selecting' ? first.pv.assigned ?? [] : []));
  const [ready, setReady] = useState(false);
  useEffect(() => { const t = window.setTimeout(() => setReady(true), 300); return () => clearTimeout(t); }, []);
  usePlacementsRev();
  const q = useTableFixture('all-placements' satisfies ResourceKey);
  const ctl = useTableControls(q.fixture, LIST_CONTROLS['all-placements'], 'plpick');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const all = useMemo(() => (q.fixture ? (fixtureRows(q.fixture) as FixtureTableRow[]) : []), [q.fixture]);
  const recOf = (r: { id: string | number }) => placementAt(String(r.id));
  const blocked = (r: FixtureTableRow): 'rej' | 'full' | '' => { const t = recOf(r); if (!t) return ''; return rej.has(t.pl.id ?? '') ? 'rej' : t.st === 'Full' && !was.has(t.pl.id ?? '') ? 'full' : ''; };
  /* the ticked rows: the offered ones start ticked (the ones that can't be offered again never are) */
  const [picked, setPicked] = useState<string[] | null>(null);
  const sel = picked ?? all.filter((r) => { const t = recOf(r); return !!t && was.has(t.pl.id ?? '') && !blocked(r); }).map((r) => String(r.id));
  const ids = sel.map((id) => placementAt(id)?.pl.id).filter((x): x is string => !!x);
  const changed = ids.length !== was.size || ids.some((x) => !was.has(x));
  const rows = useMemo(() => { const t = query.trim().toLowerCase(); return t ? all.filter((r) => r.cells.some((c) => cellText(c).toLowerCase().includes(t))) : all; }, [all, query]);
  const columns = useMemo(() => {
    if (!q.fixture) return [];
    const cols = fixtureColumns(q.fixture); /* the last column (Actions) is hidden by `.plpk` */
    const plain = cols[0];
    cols[0] = { ...plain, render: (r: FixtureTableRow, i: number) => {
      const t = placementAt(String(r.id));
      const tag = t && rej.has(t.pl.id ?? '') ? ['Rejected before', 'bg-red-100 text-red-600'] : t && was.has(t.pl.id ?? '') ? ['Offered', 'bg-blue-100 text-blue-700'] : null;
      return tag ? <><span className="cell pk-cell text-grey-900">{cellText(r.cells[0])}</span><span className={`pk-tag pill !h-5 !px-2 !text-[11px] ml-1.5 align-middle ${tag[1]}`}>{tag[0]}</span></> : plain.render(r, i);
    } };
    return cols;
  }, [q.fixture, rej, was]);
  const cs = useColumnSettings<FixtureTableRow>('fx:plpick', columns);
  const close = () => assignStore.close();
  const save = () => {
    const prev = ok.map((r) => edits[r.id]?.e?.pv ?? r.pv);
    const undos = ok.map((r, i) => {
      const kr = [...rejOf(prev[i])];
      const next: PlView = ids.length ? { state: 'Selecting', assigned: ids, rej: kr } : { state: 'Unassigned', rej: kr };
      return setPlView(program, r.id, next, ids.length ? 'Placements offered' : 'Placements removed');
    });
    close();
    req.onDone?.();
    plToast(ids.length ? `${ids.length} placement${ids.length > 1 ? 's' : ''} offered to ${one ? first.name : `${ok.length} participants`}${skip ? ` · ${skip} skipped` : ''}` : `Placements removed for ${first.name}`,
      () => undos.reverse().forEach((u) => u()));
  };
  const label = !ids.length && was.size ? 'Remove all placements' : ids.length ? (was.size ? `Save · ${ids.length} placement${ids.length > 1 ? 's' : ''}` : `Assign ${ids.length} placement${ids.length > 1 ? 's' : ''}`) : 'Assign placements';
  const T = DataTable as unknown as (p: Record<string, unknown>) => JSX.Element;
  return (
    <div id="layer" style={{ display: 'contents' }}>
      <DrawerDialog title="Assign placements" className="mdrawer-xl" autoFocus={false} onClose={close}
        actions={[{ label: 'Cancel', onClick: close }, { label, variant: 'primary', disabled: !changed, className: changed ? undefined : 'opacity-50 cursor-not-allowed', onClick: save }]}>
        <div className="flex flex-col gap-3 plpk">
          <div className="text-sm text-grey-700">Choose the placements {one ? <b className="text-grey-1000">{first.name}</b> : <b className="text-grey-1000">{ok.length} participants</b>} can pick from. They then choose the most suitable ones.</div>
          {skip ? <div className="rounded-xl bg-primary-50 px-3 py-2.5 text-xs text-grey-700">{skip} selected participant{skip > 1 ? 's are' : ' is'} skipped — already waiting approval or approved.</div> : null}
          <div className="text-xs font-medium text-grey-600" aria-live="polite">{ids.length} selected{rej.size ? ` · ${rej.size} rejected before` : ''}</div>
          <div data-plpk="">
            {q.error ? <LoadError what="this table" table onRetry={q.retry} />
              : !ready || !q.fixture ? <>{[1, 2, 3, 4].map((i) => <div key={i} className="h-12 rounded-lg bg-primary-50 animate-pulse mb-2" aria-hidden="true" />)}<span className="sr-only" role="status">Loading placements…</span></>
              : !all.length ? <div className="py-10 text-center"><div className="text-sm font-medium text-grey-1000">No placements yet</div><div className="text-xs text-grey-600 mt-1">Add placements in View Placements, then assign them here.</div></div>
              : <T variant="full" columns={cs.columns} rows={rows} bulkBar={false} plainSelectAll openRowId={null} page={page} onPageChange={setPage} query={query} onClearSearch={() => setQuery('')}
                  selection={sel} onSelectionChange={(v: (string | number)[]) => setPicked(v.map(String))}
                  rowState={(r: FixtureTableRow) => { const b = blocked(r); return b ? { disabled: true, className: 'opacity-60', tip: b === 'rej' ? 'Rejected before — can’t be offered again' : 'Full — no open spots' } : undefined; }}
                  onRowClick={(r: FixtureTableRow) => { if (blocked(r)) return; const id = String(r.id); setPicked(sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id]); }}
                  toolbar={<TableToolbar variant="leads" addLabel="" showAdd={false} query={query} onQueryChange={(x: string) => { setQuery(x); setPage(1); }} onClearSearch={() => setQuery('')} {...ctl.toolbar} groupable={false} onSettings={cs.onSettings} />}
                  {...ctl.tableProps} />}
          </div>
        </div>
      </DrawerDialog>
      {ctl.overlays}
      {cs.drawer}
    </div>
  );
}
