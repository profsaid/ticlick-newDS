import { useState } from 'react';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { PickerPopover } from '@/components/molecules/PickerPopover';
import { removedToast, toast } from '@crm/shared/toast/toast';
import { cellText, removedScope, type TableFixture } from './cells';
import { editRec, STAFF } from './fc';

/** The label set of the prototype's bulk "Label" (`LABELS`). */
const LABELS: [string, string][] = [['Design', 'bg-pink-100 text-pink-700'], ['VIP', 'bg-teal-100 text-teal-700'], ['Urgent', 'bg-red-100 text-red-600'], ['Returning', 'bg-primary-100 text-primary-1000'], ['Docs missing', 'bg-yellow-100 text-yellow-800']];
/** Labels a record starts with, derived from its id (prototype `rowLabels`). Kept for the session. */
const rowLabels = new Map<string, Set<string>>();
const labelsOf = (id: string) => {
  let s = rowLabels.get(id);
  if (!s) {
    const n = [...id].reduce((a, c) => a + c.charCodeAt(0), 0);
    s = new Set(n % 3 === 0 ? [] : [LABELS[n % LABELS.length][0]]);
    rowLabels.set(id, s);
  }
  return s;
};
const csv = (v: string) => { const x = v.replace(/\s+/g, ' ').trim(); return /[",\n]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x; };
const num = (n: number) => n.toLocaleString('en');

type Pop = { kind: 'assign' | 'label' | 'export'; anchor: HTMLElement; ids: string[] };

/**
 * The bulk bar of a table (prototype `bbAssign`, `bbLabel`, `bulkExport`, `bbDelete`, Send reminder, More actions).
 * `name` is the prototype's table key (the export file name), `fixture` the table's data, `removed` the rows already deleted and `view` the ids left after search and filters.
 */
export function useBulkActions({ name, fixture, removed, view, onUpload }: { name: string; fixture: TableFixture | undefined; removed: Record<string, unknown>; view: string[] | null; onUpload?: (ids: string[], clear: () => void) => void }) {
  const [pop, setPop] = useState<Pop | null>(null);
  const close = () => setPop(null);
  const rows = () => (fixture?.rows ?? []).filter((r) => !(removed[String(r.id)] as { gone?: boolean } | undefined)?.gone);

  const download = (ids: Set<string> | null) => {
    if (!fixture) return;
    const cols = fixture.cols.map((c, i) => [c.label, i] as const).filter(([l]) => l !== 'Actions');
    const out = rows().filter((r) => !ids || ids.has(String(r.id)));
    const head = cols.map(([l]) => csv(l)).join(',');
    const body = out.map((r) => cols.map(([, i]) => { const t = cellText(r.cells[i]); return csv(t === '—' ? '' : t); }).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([`\ufeff${head}\n${body}`], { type: 'text/csv' }));
    a.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    toast(`${num(out.length)} rows exported`);
  };

  const onBulkAction = (action: string, raw: (string | number)[], clear: () => void) => {
    const ids = raw.map(String);
    const button = (i: number) => document.querySelectorAll<HTMLElement>('#bulkbar [aria-haspopup]')[i];
    if (action === 'upload') onUpload?.(ids, clear);
    else if (action === 'assign') setPop({ kind: 'assign', anchor: button(0), ids });
    else if (action === 'label') setPop({ kind: 'label', anchor: button(1), ids });
    else if (action === 'export') setPop({ kind: 'export', anchor: [...document.querySelectorAll<HTMLElement>('#bulkbar button')].find((b) => b.textContent === 'Export') as HTMLElement, ids });
    else if (action === 'reminder') toast(`Reminder sent to ${ids.length} (prototype)`);
    else if (action === 'more') toast('More actions — not part of this flow');
    else if (action === 'delete') {
      const scope = removedScope();
      const undo = ids.map((id) => editRec(scope, id, 'gone', true));
      clear();
      removedToast(`${ids.length} record${ids.length > 1 ? 's' : ''} moved to Trash`, () => undo.reverse().forEach((u) => u()));
    }
  };

  let overlay = null;
  if (pop?.kind === 'assign') {
    overlay = <DropdownMenu anchor={pop.anchor} items={STAFF} field="employees" search onClose={close} onPick={(v) => { pop.ids.forEach((id) => editRec(`as:${location.hash.split('?')[0]}`, id, 'assigned', v)); toast(`${pop.ids.length} assigned to ${v}`); }} />;
  } else if (pop?.kind === 'label') {
    overlay = <PickerPopover anchor={pop.anchor} onClose={close} items={LABELS.map(([l, c]) => ({ value: l, content: <span className={`pill !h-6 !px-2 !text-[11px] ${c}`}>{l}</span> }))}
      onPick={(v) => { let n = 0; pop.ids.forEach((id) => { const s = labelsOf(id); if (!s.has(v)) { s.add(v); n += 1; } }); toast(`Label “${v}” added to ${n}`); }} />;
  } else if (pop?.kind === 'export') {
    const all = rows().length, vis = view?.length ?? all, sel = pop.ids.length;
    const items: [string, Set<string> | null][] = [];
    if (sel && sel < all) items.push([`Export selected (${num(sel)})`, new Set(pop.ids)]);
    if (vis < all && vis !== sel) items.push([`Export filtered results (${num(vis)})`, new Set(view ?? [])]);
    items.push([`Export all records (${num(all)})`, null]);
    overlay = <DropdownMenu anchor={pop.anchor} right search={false} items={items.map(([l]) => l)} onClose={close} onPick={(_, i) => download(items[i][1])} />;
  }
  return { onBulkAction, overlay };
}
