// Page `ExchangePrograms` — one component per state; ../routes.ts says which one each route renders.
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ListPage } from '@/components/templates/ListPage';
import { Card } from '@/components/molecules/Card';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { ActionsCell } from '@/components/organisms/DataTable/cells';
import { PROGRAM_COLUMNS, type ProgramRow } from '@/components/organisms/DataTable/samples';
import { ResourceDataTable } from '@crm/shared/table/ResourceDataTable';
import { useResource } from '@crm/data';
import { useRecordControls, type RecordControlsSpec } from '@crm/shared/table/useRecordControls';
import { DeletedToast, useRowOps } from '@crm/shared/table/fc';
import { useColumnSettings } from '@crm/shared/table/useColumnSettings';
import { toast } from '@crm/shared/toast/toast';
import { isoOfText } from '@crm/shared/table/cells';
import { wizFromRow, wizStore } from '@crm/shared/wizard/wizardStore';
import { useSaveTemplate } from '@crm/shared/wizard/TemplateDialogs';
import { setTemplateQuery } from '@crm/shared/wizard/templates';

/** Prototype `filterFields('programs')` / `grpList('programs')`. */
const CONTROLS: RecordControlsSpec = {
  filters: [{ label: 'Status', col: 'status' }, { label: 'Start Date', col: 'start', type: 'dq' }, { label: 'Deadline', col: 'deadline', type: 'dq' }],
  groups: [{ label: 'Status', col: 'status' }],
};

/** `#programs` — `pgProgsEx`: 40 programs, 25 per page. Add and Edit open the program wizard (`newProgram` / `progEdit`), Duplicate is a sample toast, Delete removes the row with Undo. */
export const Default = () => {
  const go = useNavigate();
  const all = useResource('sample__programs');
  const rows = (all.data ?? []) as unknown as ProgramRow[];
  const save = useSaveTemplate();
  const ops = useRowOps<ProgramRow>('sample__programs');
  const [gone, setGone] = useState<{ name: string; undo: () => void } | null>(null);
  const [query, setQuery] = useState('');
  const columns = useMemo(() => PROGRAM_COLUMNS.map((c) => (c.key === 'start' || c.key === 'deadline' ? { ...c, filter: { kind: 'date' as const, date: (r: ProgramRow) => isoOfText(String(r[c.key as 'start' | 'deadline'] ?? '')) } } /* prototype: Start Date / Deadline filter by date presets */ : c.key === 'act' ? {
    ...c,
    width: 176, /* four icons: Duplicate, Edit, Save as template, Delete */
    render: (r: ProgramRow) => (
      <span onClick={(e) => e.stopPropagation()}>
        <ActionsCell variant="program" onDuplicate={() => toast('Program duplicated (prototype)')} onEdit={() => { wizStore.reset(wizFromRow(r)); go('/create/info'); }} onSaveTemplate={() => save.open(wizFromRow(r), r.name)}
          onDelete={() => { const undo = ops.remove(String(r.id)); setGone({ name: r.name, undo }); }} />
      </span>
    ),
  } : c)), [ops, go, save]);
  const cs = useColumnSettings<ProgramRow>('programs', columns);
  const ctl = useRecordControls<ProgramRow>(rows, cs.columns, CONTROLS);
  const select = useMemo(() => (rs: ProgramRow[]) => { const q = query.trim().toLowerCase(); return q ? rs.filter((r) => `${r.name} ${r.code}`.toLowerCase().includes(q)) : rs; }, [query]);
  return (
    <ListPage route="programs">
      <Card className="overflow-hidden">
        <TableToolbar variant="list" addLabel="Add" onAdd={() => { setTemplateQuery(''); go('/create/start'); }} {...ctl.toolbar} query={query} onQueryChange={setQuery} onClearSearch={() => setQuery('')} onSettings={cs.onSettings} />
        <ResourceDataTable<ProgramRow> resource="sample__programs" variant="page" select={select} query={query} onClearSearch={() => setQuery('')} {...ctl.tableProps} columns={cs.columns} />
        {ctl.overlays}
        {cs.drawer}
        {save.node}
        {gone ? <DeletedToast name={gone.name} onUndo={() => { gone.undo(); setGone(null); }} onClose={() => setGone(null)} /> : null}
      </Card>
    </ListPage>
  );
};
