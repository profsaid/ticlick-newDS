// Page `StudyAbroadPrograms` — one component per state; ../routes.ts says which one each route renders.
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ListPage } from '@/components/templates/ListPage';
import { Card } from '@/components/molecules/Card';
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
/* the button's own orange glyph (prototype `data-ic="gen"`), not the side menu's finder icon */
const FINDER_ICON = <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="var(--c-secondary-1000)" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7.66667 2.16797L2.75 4.91797C1.83333 5.41797 1.83333 6.7513 2.75 7.2513L7.66667 10.0013C8.08333 10.2513 8.83333 10.2513 9.25 10.0013L14.1667 7.2513C15.0833 6.7513 15.0833 5.41797 14.1667 4.91797L9.25 2.16797C8.83333 1.91797 8.08333 1.91797 7.66667 2.16797Z" /><path d="M4.66699 8.66797V11.7513C4.66699 12.5013 5.25033 13.3346 6.00033 13.5846L7.83366 14.168C8.16699 14.2513 8.66699 14.2513 9.00033 14.168" /><path d="M15.417 9.58203V6.33203" /><path d="M11.667 14.5013C11.667 15.2527 11.9655 15.9734 12.4969 16.5048C13.0282 17.0361 13.7489 17.3346 14.5003 17.3346C15.2518 17.3346 15.9724 17.0361 16.5038 16.5048C17.0351 15.9734 17.3337 15.2527 17.3337 14.5013C17.3337 13.7499 17.0351 13.0292 16.5038 12.4978C15.9724 11.9665 15.2518 11.668 14.5003 11.668C13.7489 11.668 13.0282 11.9665 12.4969 12.4978C11.9655 13.0292 11.667 13.7499 11.667 14.5013Z" /><path d="M18.3333 18.3333L16.5 16.5" /></svg>;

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
          extra={<a href="#sa/finder" className="btn btn-w h-10 px-4">{FINDER_ICON}Program Finder</a>} />
        <ResourceDataTable<SaProgramRow> resource="sample__sa-programs" variant="page" select={select} query={query} onClearSearch={() => setQuery('')} {...ctl.tableProps} columns={cs.columns} />
        {ctl.overlays}
        {cs.drawer}
        {save.node}
        {gone ? <DeletedToast name={gone.name} onUndo={() => { gone.undo(); setGone(null); }} onClose={() => setGone(null)} /> : null}
      </Card>
    </ListPage>
  );
};
