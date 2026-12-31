// Page `Leads` — one component per state; ../routes.ts says which one each route renders.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { markLeadsSeen } from '../leadsSeen';
import { ListPage } from '@/components/templates/ListPage';
import { Tabs } from '@/components/molecules/Tabs';
import { Card } from '@/components/molecules/Card';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { LEAD_COLUMNS, type LeadRow } from '@/components/organisms/DataTable/samples';
import { ResourceDataTable } from '@crm/shared/table/ResourceDataTable';
import { useLeadsTable } from '@crm/shared/tia/leadsTable';
import { useResource } from '@crm/data';
import { LeadPeek } from '@crm/shared/profile/LeadPeek';
import { useRecordControls } from '@crm/shared/table/useRecordControls';
import { LEADS_CONTROLS, dupPass } from '@crm/shared/table/controls';
import { matchExtras } from '@crm/shared/table/useRecordControls';
import type { TableFilters } from '@/components/organisms/DataTable';
import { toast } from '@crm/shared/toast/toast';
import { useColumnSettings } from '@crm/shared/table/useColumnSettings';
import { LeadActionsCell, LeadEnrollCell, LeadScreenCell } from '../leadCells';
import { LiveNotesCell } from '@crm/shared/table/notes';
import { withFlag } from '@crm/shared/table/cells';
import { useRecordBulk } from '@crm/shared/table/useBulkActions';
import { wireFc, STAFF, PARTNERS, UNIS, LEAD_ST, RANKS, ENG, PROGS, LABEL_NAMES, type FcSpec } from '@crm/shared/table/fc';


/** The prototype's `applyRows('leads', …)`: `Active only` (archived leads are not in the table) and the search box, which looks in name, code, email, status and rank. */
const SEARCH_IN = ['name', 'code', 'email', 'status', 'rank'] as const;
const leadsMatching = (query: string, filters: TableFilters = {}) => (rows: LeadRow[]) => {
  const q = query.trim().toLowerCase();
  const show = filters['x:show']?.[0] ?? 'Active only' /* Filter panel "Show only" */;
  const kept = rows.filter((r) => (show === 'Show all' || (show === 'Archived only' ? r.archived : !r.archived)) && (!q || SEARCH_IN.some((f) => String(r[f]).toLowerCase().includes(q))));
  return matchExtras(kept, LEADS_CONTROLS, filters, dupPass as (set: string[], r: LeadRow) => boolean);
};

/** Labels is a list per lead: the column filter matches each label, not the joined text. */
const daysAgoIso = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); };
/* prototype column filters: Labels by each label · Status lists all 10 statuses in their order (`fspec`) · Last Update by date presets · Meetings Note by dates and number of notes */
const BASE_COLUMNS = LEAD_COLUMNS.map((c) => (['prog', 'src', 'upd', 'enr'].includes(c.key) ? { ...c, /* the prototype sorts by the record's field of the column's name; its leads have none for these four */ sortValue: () => '' } : c)).map((c) => (c.key === 'lbl' ? { ...c, filter: { kind: 'choice' as const, values: (r: LeadRow) => r.labels } }
  : c.key === 'status' ? { ...c, filter: { kind: 'choice' as const, options: LEAD_ST } }
    : c.key === 'upd' ? { ...c, filter: { kind: 'date' as const, date: (r: LeadRow) => (String(r.upd).match(/^\d+$/) ? daysAgoIso(+r.upd) : '') } }
      : c.key === 'mn' ? { ...c, filter: { kind: 'notes' as const, dates: () => [] as string[], count: (r: LeadRow) => r.mn } }
        /* copied as the prototype has them, faults included (Saeed, 15 Dec): Programs lists each lead's joined list, Enroll lists every lead as None, Phone shows the flag */
        : c.key === 'prog' ? { ...c, filter: { kind: 'choice' as const, values: (r: LeadRow) => (r.prog.length ? [r.prog.join(', ')] : []) } }
          : c.key === 'enr' ? { ...c, filter: { kind: 'choice' as const, values: () => [] as string[] } }
            : c.key === 'phone' ? { ...c, filter: { kind: 'choice' as const, values: (r: LeadRow) => (r.f.phone?.[1] ? [withFlag(r.f.phone.join(' '))] : []) } } : c));
/** The editors of the Leads cells (prototype `FC_DEF`: assigned, gender, eng, uni, age, status, prog, rank, labels, partner). */
const f = (r: LeadRow, k: keyof LeadRow['f'], v: unknown) => ({ ...r, f: { ...r.f, [k]: v } }) as LeadRow;
const LEAD_FC: Partial<Record<string, FcSpec<LeadRow>>> = {
  assigned: { type: 'single', label: 'Assigned to', options: STAFF, search: true, noneLabel: 'Unassigned', searchPlaceholder: 'Search employees…', get: (r) => r.assigned || null, put: (r, v) => ({ ...r, assigned: (v as string) || '' }) },
  gender: { type: 'dd', label: 'Gender', options: ['Male', 'Female'], search: false, get: (r) => r.f.gender, put: (r, v) => f(r, 'gender', v) },
  eng: { type: 'dd', label: 'English Level', options: ENG, search: false, get: (r) => r.f.eng, put: (r, v) => f(r, 'eng', v) },
  uni: { type: 'dd', label: 'University', options: UNIS, get: (r) => r.f.uni, put: (r, v) => f(r, 'uni', v) },
  age: { type: 'date', label: 'Age', age: true, hint: 'Date of birth', get: (r) => r.f.age, put: (r, v) => f(r, 'age', v) },
  status: { type: 'single', label: 'Status', options: LEAD_ST, get: (r) => r.status, put: (r, v) => ({ ...r, status: (v as string) || '' }) },
  prog: { type: 'multi', label: 'Programs', options: PROGS, get: (r) => r.prog, put: (r, v) => ({ ...r, prog: (v as string[]) ?? [] }) },
  rank: { type: 'single', label: 'Ranks', options: RANKS, search: false, get: (r) => r.rank, put: (r, v) => ({ ...r, rank: v as LeadRow['rank'] }) },
  lbl: { type: 'multi', label: 'Labels', options: LABEL_NAMES, searchPlaceholder: 'Search labels…', get: (r) => r.labels, put: (r, v) => ({ ...r, labels: (v as string[]) ?? [] }) },
  partner: { type: 'single', label: 'Partner', options: PARTNERS, noneLabel: 'No partner', searchPlaceholder: 'Search partners…', get: (r) => r.f.partner || null, put: (r, v) => f(r, 'partner', v ?? '') },
};
const COLUMNS = wireFc('leads', BASE_COLUMNS, LEAD_FC, 'leads').map((c) => (
  c.key === 'ln' ? { ...c, render: (r: LeadRow) => <LiveNotesCell scope="leads" id={String(r.id)} name={r.name} partner={r.f.partner} count={r.ln} latest={r.lnLatest ? { on: r.lnLatest.at, by: r.lnLatest.by } : undefined} /> }
  : c.key === 'mn' ? { ...c, render: (r: LeadRow) => <LiveNotesCell scope="leads" id={String(r.id)} name={r.name} kind="meeting" partner={r.f.partner} count={r.mn} /> }
  : c.key === 'screen' ? { ...c, render: (r: LeadRow) => <LeadScreenCell r={r} /> }
  : c.key === 'enr' ? { ...c, render: (r: LeadRow) => <LeadEnrollCell r={r} /> }
  : c.key === 'act' ? { ...c, render: (r: LeadRow) => <LeadActionsCell r={r} /> } : c));

/** A lead's cell as the prototype's CSV export writes it (`cellText`). */
const notes = (n: number) => (n ? `${n} note${n > 1 ? 's' : ''}` : '');
function exportText(key: string, r: LeadRow): string {
  switch (key) {
    case 'name': return r.name;
    case 'phone': return r.f.phone[1] ? withFlag(r.f.phone.join(' ')) : '';
    case 'wa': return r.f.wa?.[1] ? withFlag(r.f.wa.join(' ')) : '';
    case 'gender': case 'eng': case 'uni': case 'age': case 'screen': return r.f[key] ?? '';
    case 'mn': return notes(r.mn);
    case 'ln': return r.lnLatest?.on ?? '';
    case 'partner': return r.f.partner ? `${r.f.partner.split(' ').map((x) => x[0]).slice(0, 2).join('')} ${r.f.partner}` : '';
    case 'prog': return r.prog.join(', ');
    case 'lbl': return r.labels.join(', ');
    case 'penr': return r.progs.join(', ');
    case 'est': return r.progs.length ? 'Enrolled' : 'Not Enrolled';
    default: return String((r as unknown as Record<string, unknown>)[key] ?? '');
  }
}

const LeadsTabs = ({ route = 'leads' }: { route?: string }) => <Tabs value={route} onChange={(v) => { window.location.hash = `#${v}`; }} tabs={[{ label: 'Leads', value: 'leads', count: '1385' }, { label: 'Follow-ups', value: 'leads/follow-ups', count: 800 }]} />;

const Page = ({ collapsed = false, stats = false }: { collapsed?: boolean; stats?: boolean }) => {
  const [open, setOpen] = useState(stats);
  /* selection and column filters are shared with Ask Tia ("Ask Tia about these", "Open in Leads with this filter") */
  const t = useLeadsTable();
  useEffect(markLeadsSeen, []);
  const [query, setQueryRaw] = useState('');
  const [page, setPage] = useState(1);
  const setQuery = (q: string) => { setQueryRaw(q); setPage(1); } /* a new search starts on page 1, as the prototype does */;
  const select = useCallback(leadsMatching(query, t.filters), [query, t.filters]);
  const all = useResource('leads');
  const active = useMemo(() => ((all.data ?? []) as unknown as LeadRow[]).filter((r) => !r.archived), [all.data]);
  const [peek, setPeek] = useState<string | null>(null) /* the lead side panel (prototype `pvOpen`) */;
  const [viewIds, setViewIds] = useState<string[] | null>(null) /* the rows as the table lists them (filters, sort): Previous / Next follow it */;
  const peekIds = useMemo(() => viewIds ?? select(active).map((r) => String(r.id)), [viewIds, select, active]);
  const cs = useColumnSettings<LeadRow>('leads', COLUMNS);
  const ctl = useRecordControls<LeadRow>(active, cs.columns, LEADS_CONTROLS, { filters: t.filters, onFiltersChange: t.onFiltersChange });
  const chosen = useMemo(() => { const set = new Set(t.selection.map(String)); return ((all.data ?? []) as unknown as LeadRow[]).filter((r) => set.has(String(r.id))); }, [all.data, t.selection]);
  const allArchived = !!chosen.length && chosen.every((r) => r.archived);
  const bulk = useRecordBulk<LeadRow>({ name: 'leads', resource: 'leads', columns: cs.columns.filter((c) => !c.hidden && c.key !== 'act' && c.key !== 'enr').map((c) => ({ key: c.key, label: String(c.label) })), text: exportText,
    view: peekIds, allArchived, status: (r, v) => ({ ...r, status: v }), archive: (r, on) => ({ ...r, archived: on }) });
  return (
    <ListPage route="leads" menuCollapsed={collapsed} dashboardToggle statsOpen={open} onToggleStats={() => setOpen(!open)} tabs={<LeadsTabs />}>
      <Card className="mt-6 overflow-hidden">
        <TableToolbar variant="leads" addLabel="Add Leads" onAdd={() => toast('Add Leads — not part of this flow')} {...ctl.toolbar} onSettings={cs.onSettings} query={query} onQueryChange={setQuery} onClearSearch={() => setQuery('')} />
        <ResourceDataTable<LeadRow> resource="leads" bulkTable="leads" bulkAllArchived={allArchived} onBulkAction={bulk.onBulkAction} select={select} query={query} onClearSearch={() => setQuery('')} page={page} onPageChange={setPage} onRowClick={(r) => setPeek(String(r.id))} onViewRows={(rows) => setViewIds(rows.map((r) => String(r.id)))} openRowId={peek ?? undefined} variant="page" columns={cs.columns} selection={t.selection} onSelectionChange={t.onSelectionChange} {...ctl.tableProps} />
        {bulk.overlay}
        {ctl.overlays}
        {cs.drawer}
        {peek ? <LeadPeek id={peek} ids={peekIds} onChange={setPeek} onClose={() => setPeek(null)} /> : null}
      </Card>
    </ListPage>
  );
};

/** `#leads` — `pgLeads`: Leads / Follow-ups tabs, toolbar, the prototype's 1,385 active leads, paged 25 at a time (the dashboard cards are hidden until the status-bar toggle is pressed). */
export const Default = () => <Page />;
/** Side menu collapsed to 80 px. */
export const SidebarCollapsed = () => <Page collapsed />;
