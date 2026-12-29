// Page `StudyAbroadPrograms` — one component per state; ../routes.ts says which one each route renders.
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ListPage } from '@/components/templates/ListPage';
import { Card } from '@/components/molecules/Card';
import { Icon } from '@/components/atoms/Icon';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { ActionsCell } from '@/components/organisms/DataTable/cells';
import { SA_PROGRAM_COLUMNS, type SaProgramRow } from '@/components/organisms/DataTable/samples';
import { ResourceDataTable } from '@crm/shared/table/ResourceDataTable';
import { useResource } from '@crm/data';
import { useRecordControls, type RecordControlsSpec } from '@crm/shared/table/useRecordControls';
import { DeletedToast, useRowOps } from '@crm/shared/table/fc';
import { useColumnSettings } from '@crm/shared/table/useColumnSettings';
import { toast } from '@crm/shared/toast/toast';
import { wizFromRow, wizStore } from '@crm/shared/wizard/wizardStore';
import { useSaveTemplate } from '@crm/shared/wizard/TemplateDialogs';
import { setTemplateQuery } from '@crm/shared/wizard/templates';

const CONTROLS: RecordControlsSpec = {
  filters: [{ label: 'Status', col: 'status' }],
  groups: [{ label: 'Status', col: 'status' }],
};

/** `#sa/programs` — `pgProgsSa`: Schools and Countries columns, Program Finder button. Add and Edit open the Study Abroad wizard. */
export const Default = () => {
  const go = useNavigate();
  const all = useResource('sample__sa-programs');
  const rows = (all.data ?? []) as unknown as SaProgramRow[];
  const save = useSaveTemplate();
  const ops = useRowOps<SaProgramRow>('sample__sa-programs');
  const [gone, setGone] = useState<{ name: string; undo: () => void } | null>(null);
  const [query, setQuery] = useState('');
  const columns = useMemo(() => SA_PROGRAM_COLUMNS.map((c) => (c.key === 'act' ? {
    ...c,
    render: (r: SaProgramRow) => (
      <span onClick={(e) => e.stopPropagation()}>
        <ActionsCell variant="program" onDuplicate={() => toast('Program duplicated (prototype)')} onEdit={() => { wizStore.reset(wizFromRow(r)); go('/sa/create/info'); }} onSaveTemplate={() => save.open(wizFromRow(r), r.name)}
          onDelete={() => { const undo = ops.remove(String(r.id)); setGone({ name: r.name, undo }); }} />
      </span>
    ),
  } : c)), [ops, go, save]);
  const cs = useColumnSettings<SaProgramRow>('sa-programs', columns);
  const ctl = useRecordControls<SaProgramRow>(rows, cs.columns, CONTROLS);
  const select = useMemo(() => (rs: SaProgramRow[]) => { const q = query.trim().toLowerCase(); return q ? rs.filter((r) => `${r.name} ${r.code}`.toLowerCase().includes(q)) : rs; }, [query]);
  return (
    <ListPage route="sa/programs">
      <Card className="overflow-hidden">
        <TableToolbar variant="list" addLabel="Add" onAdd={() => { setTemplateQuery(''); go('/sa/create/start'); }} {...ctl.toolbar} query={query} onQueryChange={setQuery} onClearSearch={() => setQuery('')} onSettings={cs.onSettings}
          extra={<a href="#sa/finder" className="btn btn-w h-10 px-4"><Icon name="tc:program-finder" size={20} />Program Finder</a>} />
        <ResourceDataTable<SaProgramRow> resource="sample__sa-programs" variant="page" select={select} query={query} onClearSearch={() => setQuery('')} {...ctl.tableProps} columns={cs.columns} />
        {ctl.overlays}
        {cs.drawer}
        {save.node}
        {gone ? <DeletedToast name={gone.name} onUndo={() => { gone.undo(); setGone(null); }} onClose={() => setGone(null)} /> : null}
      </Card>
    </ListPage>
  );
};
