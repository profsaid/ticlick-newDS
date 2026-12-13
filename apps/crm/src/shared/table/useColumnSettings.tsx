import { useMemo, useSyncExternalStore } from 'react';
import { ColumnSettingsDrawer, type ColumnSetting } from '@/components/organisms/ColumnSettingsDrawer';
import type { DataTableColumn, TableRow } from '@/components/organisms/DataTable';
import { toast } from '@crm/shared/toast/toast';
import { savedViews, tableKey, useSavedViews } from './savedViews';

/**
 * The Table settings button (prototype `colSet` → `colSettings`): the Columns drawer shows / hides, reorders, pins and renames columns.
 * The choice is kept per table for the session. The first column and Actions stay where they are.
 */
type Choice = { order: string[]; hidden: string[]; pinned: string[]; renamed: Record<string, string> };
const choices = new Map<string, Choice>();
const opened = new Set<string>();
/** Opens the Columns drawer of a table from anywhere (the toolbar and the table can be different components). */
export function openColumnSettings(table: string) { opened.add(table); emit(); }
const subs = new Set<() => void>();
let ver = 0;
const emit = () => { ver += 1; subs.forEach((f) => f()); };

const title = <R extends TableRow>(c: DataTableColumn<R>) => String((c as { title?: string }).title ?? (typeof c.label === 'string' ? c.label : c.key));

export function useColumnSettings<R extends TableRow>(table: string, columns: DataTableColumn<R>[]) {
  useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => ver);
  const open = opened.has(table);
  const setOpen = (v: boolean) => { if (v) opened.add(table); else opened.delete(table); emit(); };
  const sv = useSavedViews(tableKey());
  const cur = sv.views.find((v) => v.id === sv.currentId) ?? null;
  const ch = choices.get(table);
  const first = columns[0];
  const act = columns.find((c) => c.key === 'act');
  const middle = columns.filter((c) => c !== first && c !== act);
  const shown = useMemo(() => {
    if (!ch) return columns.filter((c) => !(c as { hidden?: boolean }).hidden);
    const byKey = new Map(middle.map((c) => [c.key, c]));
    const ordered = [...ch.order.map((k) => byKey.get(k)).filter(Boolean) as DataTableColumn<R>[], ...middle.filter((c) => !ch.order.includes(c.key))];
    const vis = ordered.filter((c) => !ch.hidden.includes(c.key)).map((c) => ({ ...c, label: ch.renamed[c.key] ?? c.label, pinned: ch.pinned.includes(c.key) || undefined }));
    const pins = vis.filter((c) => c.pinned);
    return [first, ...pins, ...vis.filter((c) => !c.pinned), ...(act ? [act] : [])].filter(Boolean) as DataTableColumn<R>[];
  }, [columns, ch]); // eslint-disable-line react-hooks/exhaustive-deps
  const settings: ColumnSetting[] = (ch ? [...ch.order.map((k) => middle.find((c) => c.key === k)).filter(Boolean) as DataTableColumn<R>[], ...middle.filter((c) => !ch.order.includes(c.key))] : middle)
    .map((c) => ({ key: c.key, label: title(c), renamed: ch?.renamed[c.key], visible: ch ? !ch.hidden.includes(c.key) : !(c as { hidden?: boolean }).hidden, pinned: ch?.pinned.includes(c.key) }));
  const save = (cols: ColumnSetting[]) => {
    choices.set(table, { order: cols.map((c) => c.key), hidden: cols.filter((c) => !c.visible).map((c) => c.key), pinned: cols.filter((c) => c.pinned).map((c) => c.key), renamed: Object.fromEntries(cols.filter((c) => c.renamed).map((c) => [c.key, c.renamed as string])) });
    emit();
  };
  const drawer = open ? (
    <ColumnSettingsDrawer firstLabel={first ? title(first) : ''} columns={settings} onChange={save} viewName={cur?.name ?? null}
      onReset={() => { choices.delete(table); emit(); }}
      onAddColumn={() => toast('Add column — not part of this flow')}
      onUpdateView={() => { if (cur) { setOpen(false); toast(`View “${cur.name}” updated`); } }}
      onSaveView={(name) => { savedViews.add({ table: tableKey(), name, shared: false, filters: {}, groupBy: null, isDefault: false }); setOpen(false); toast(`View “${name}” saved for you`); }}
      onClose={() => setOpen(false)} />
  ) : null;
  return { columns: shown, drawer, onSettings: () => setOpen(true) };
}
