import { useState } from 'react';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { PickerPopover } from '@/components/molecules/PickerPopover';
import { removedToast, toast, undoToast } from '@crm/shared/toast/toast';
import { useQueryClient } from '@tanstack/react-query';
import { resourceKey, useApi, type ResourceKey } from '@crm/data';
import { editPax, paxEditById, paxEditNow } from '@crm/shared/status/paxEdits';
import { patchPax } from '@crm/shared/status/paxStatus';
import { cellText, COUNTRY, removedScope, type TableFixture } from './cells';
import { editRec, recEditsNow, LEAD_ST, STAFF } from './fc';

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
/** The labels of a record with their pill classes, for a profile header (prototype `pgProfile`). */
export const labelPills = (id: string, edited?: string[]) => (edited ?? [...labelsOf(id)]).map((label) => ({ label, cls: LABELS.find((x) => x[0] === label)?.[1] ?? (label === 'Scholarship' ? 'bg-blue-100 text-blue-700' : 'bg-grey-100 text-grey-700') }));
const csv = (v: string) => { const x = v.replace(/\s+/g, ' ').trim(); return /[",\n]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x; };
const num = (n: number) => n.toLocaleString('en');

type Pop = { kind: 'assign' | 'label' | 'export' | 'stage' | 'status'; anchor: HTMLElement; ids: string[] };

/** Export file names that are not the table's key. */
const FILE_NAME: Record<string, string> = { saSch: 'schools', saMaj: 'majors' };

/** Cultural Exchange stages (prototype `EX_STG`). */
const EX_STG = ['Profile', 'Ticket', 'Interview', 'Visa', 'Travel'];

export interface CsvText { head: string; lines: string[] }

/** What the bulk bar needs from the records behind a table. */
export interface BulkModel {
  /** The prototype's table key: the export file name. */
  name: string;
  /** How many records there are (deleted ones left out). */
  total: () => number;
  /** Header line and one line per chosen record (`null` = all). */
  csv: (ids: Set<string> | null) => CsvText | Promise<CsvText>;
  assign: (ids: string[], v: string) => void;
  /** Adds a label; returns how many records did not have it. */
  label: (ids: string[], v: string) => number;
  /** Moves to Trash; returns the Undo. */
  remove: (ids: string[]) => () => void;
  stage?: (ids: string[], v: string) => () => void;
  status?: (ids: string[], v: string) => () => void;
  /** `on` archives, otherwise unarchives; returns the Undo. */
  archive?: (ids: string[], on: boolean) => () => void;
}

/**
 * The bulk bar of a table (prototype `bbAssign`, `bbLabel`, `bbStage`, `bbStatus`, `bulkArch`, `bulkExport`, `bbDelete`, Send reminder, More actions).
 * `view` is the ids left after search and filters.
 */
export function useBulk({ model, view, onUpload, onMore, allArchived }: { model: BulkModel | null; view: string[] | null; onUpload?: (ids: string[], clear: () => void) => void; onMore?: (ids: string[], clear: () => void) => void; allArchived?: boolean }) {
  const [pop, setPop] = useState<Pop | null>(null);
  const close = () => setPop(null);
  const leads = model?.name === 'leads';
  const participants = model?.name === 'ceTrack' || model?.name === 'cePlace' || model?.name === 'ceDocs';

  const download = async (ids: Set<string> | null) => {
    if (!model) return;
    const { head, lines } = await model.csv(ids);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([`\ufeff${head}\n${lines.join('\n')}`], { type: 'text/csv' }));
    a.download = `${FILE_NAME[model.name] ?? model.name}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    toast(`${num(lines.length)} ${leads ? 'leads' : 'rows'} exported`);
  };

  const onBulkAction = (action: string, raw: (string | number)[], clear: () => void) => {
    if (!model) return;
    const ids = raw.map(String);
    const button = (i: number) => document.querySelectorAll<HTMLElement>('#bulkbar [aria-haspopup]')[i];
    if (action === 'upload') onUpload?.(ids, clear);
    else if (action === 'assign') setPop({ kind: 'assign', anchor: button(0), ids });
    else if (action === 'label') setPop({ kind: 'label', anchor: button(1), ids });
    else if (action === 'stage' || action === 'status') setPop({ kind: action, anchor: button(2), ids });
    else if (action === 'export') setPop({ kind: 'export', anchor: [...document.querySelectorAll<HTMLElement>('#bulkbar button')].find((b) => b.textContent === 'Export') as HTMLElement, ids });
    else if (action === 'reminder') toast(`Reminder sent to ${ids.length} (prototype)`);
    else if (action === 'more') { if (onMore) onMore(ids, clear); else toast('More actions — not part of this flow'); }
    else if (action === 'archive' && model.archive) {
      const undo = model.archive(ids, !allArchived);
      clear();
      undoToast(`${ids.length} lead${ids.length > 1 ? 's' : ''} ${allArchived ? 'unarchived' : 'archived'}`, undo);
    } else if (action === 'delete') {
      const undo = model.remove(ids);
      clear();
      removedToast(`${ids.length} ${participants ? 'participant' : 'record'}${ids.length > 1 ? 's' : ''} moved to Trash`, undo);
    }
  };

  let overlay = null;
  if (pop && model) {
    if (pop.kind === 'assign') {
      overlay = <DropdownMenu anchor={pop.anchor} items={STAFF} field="employees" search onClose={close} onPick={(v) => { close(); model.assign(pop.ids, v); toast(`${pop.ids.length} assigned to ${v}`); }} />;
    } else if (pop.kind === 'label') {
      overlay = <PickerPopover anchor={pop.anchor} onClose={close} items={LABELS.map(([l, c]) => ({ value: l, content: <span className={`pill !h-6 !px-2 !text-[11px] ${c}`}>{l}</span> }))}
        onPick={(v) => { close(); toast(`Label “${v}” added to ${model.label(pop.ids, v)}`); }} />;
    } else if (pop.kind === 'stage') {
      overlay = <PickerPopover anchor={pop.anchor} onClose={close} items={EX_STG.map((v) => ({ value: v, content: <span className="pill !h-6 bg-primary-100 text-primary-1000">{v}</span> }))}
        onPick={(v) => { close(); const undo = model.stage!(pop.ids, v); document.querySelector<HTMLElement>('#bulkbar button[aria-label="Clear Selection"]')?.click(); undoToast(`${pop.ids.length} moved to ${v} stage`, undo); }} />;
    } else if (pop.kind === 'status') {
      overlay = <PickerPopover anchor={pop.anchor} onClose={close} items={LEAD_ST.map((v) => ({ value: v, content: v }))}
        onPick={(v) => { close(); const undo = model.status!(pop.ids, v); undoToast(`${pop.ids.length} set to ${v}`, undo); }} />;
    } else {
      const all = model.total(), vis = view?.length ?? all, sel = pop.ids.length;
      const items: [string, Set<string> | null][] = [];
      if (sel && sel < all) items.push([`Export selected (${num(sel)})`, new Set(pop.ids)]);
      if (vis < all && vis !== sel) items.push([`Export filtered results (${num(vis)})`, new Set(view ?? [])]);
      items.push([`Export all ${leads ? 'leads' : 'records'} (${num(all)})`, null]);
      overlay = <DropdownMenu anchor={pop.anchor} right search={false} items={items.map(([l]) => l)} onClose={close} onPick={(_, i) => { close(); void download(items[i][1]); }} />;
    }
  }
  return { onBulkAction, overlay };
}

/** Cultural Exchange participant tables: Assigned to and Labels are the participant's shared edits, and the three stage tables are one list of people. */
const PAX_ROUTES = ['#tracker', '#placements', '#documents'];

/** Cultural Exchange exports list every program's participants, not only the program shown, with the record's own values (`ce-export__<table>`). */
export interface AllPrograms {
  /** How many participants all the programs have. */
  total: number;
  load: () => Promise<ExportFile>;
}
export interface ExportFile { cols: string[]; rows: string[][] }
/** The export columns a cell edited in this session is written under. */
const EDITED: Record<string, 'assigned' | 'partner' | 'gender' | 'english' | 'email' | 'phone'> = { 'Assigned to': 'assigned', Partner: 'partner', Gender: 'gender', 'Level of English': 'english', 'English Level': 'english', Email: 'email', 'Phone Number': 'phone' };

/** The export of one program table: every program's participants from the file, with the edits of this session. */
export function useEveryProgram(table: string | undefined, programs: ReadonlyArray<string | { name: string }>, counts: Record<string, number> | undefined): AllPrograms | undefined {
  const qc = useQueryClient();
  const api = useApi();
  if (!table) return undefined;
  return {
    total: programs.reduce((n, p) => n + (counts?.[typeof p === 'string' ? p : p.name] ?? 0), 0),
    load: () => {
      const k = `ce-export__${table}` as ResourceKey;
      return qc.fetchQuery({ queryKey: resourceKey(k), queryFn: () => api.get(k) }) as unknown as Promise<ExportFile>;
    },
  };
}
type FxRow = TableFixture['rows'][number];

/** The prototype's `daysAgo(0)`: the date a bulk stage move writes into "Reached at" (its Undo leaves it). */
const BULK_REACHED = '24 Nov 2026';
let tail = 0;

/**
 * The model of a table drawn from a fixture (`#…` route tables). `program` marks a Cultural Exchange table; `removed` holds the rows deleted on the page.
 */
export function fixtureModel(name: string, fixture: TableFixture | undefined, removed: Record<string, unknown>, program?: string, every?: AllPrograms): BulkModel | null {
  if (!fixture) return null;
  const route = location.hash.split('?')[0];
  const gone = (id: string) => (removed[id] as { gone?: boolean } | undefined)?.gone;
  const rows = fixture.rows.filter((r) => !gone(String(r.id)));
  const at = (label: string) => fixture.cols.findIndex((c) => c.label === label);
  const byId = new Map(rows.map((r) => [String(r.id), r]));
  const shownIn = (fx: TableFixture, prog: string | undefined, r: FxRow, label: string): string => {
    const id = String(r.id), e = prog ? paxEditNow(prog, id) : undefined, i = fx.cols.findIndex((c) => c.label === label);
    if (label === 'Assigned to') { const v = prog ? e?.assigned : (recEditsNow(`as:${route}`)[id]?.assigned as string | undefined); if (v !== undefined) return v; }
    if (label === 'Partner' && e?.partner !== undefined) return e.partner;
    if (label === 'Labels' && e?.labels) return e.labels.join(', ');
    if (label === 'Stage') { const v = recEditsNow(`fx:${route}`)[id]?.stage; if (v !== undefined) return String(v); }
    const t = i < 0 ? '' : cellText(r.cells[i]);
    /* the prototype writes the record's own value where the cell shows another text */
    if (name === 'saSch' && label === 'Country') return { ...COUNTRY, Malaysia: 'MY', Turkey: 'TR', 'United Arab Emirates': 'AE', 'United States': 'US' }[t] ?? t;
    if (name === 'saDocs' && label === 'Application status' && t === 'Pending review') return 'Pending';
    return t;
  };
  const shown = (r: FxRow, i: number) => shownIn(fixture, program, r, fixture.cols[i].label);
  const labelsNow = (id: string): string[] => {
    const i = at('Labels'), r = byId.get(id);
    if (program && i >= 0 && r) return paxEditNow(program, id)?.labels ?? String(cellText(r.cells[i])).split(/\s*,\s*/).filter((x) => x && x !== '—');
    return program ? paxEditNow(program, id)?.labels ?? [...labelsOf(id)] : [...labelsOf(id)];
  };
  const cols = fixture.cols.map((c, i) => [c.label, i] as const).filter(([l]) => l !== 'Actions');
  const people = (ids: string[]) => ids.map((id) => { const r = byId.get(id); return { id, name: String((r?.cells[0] as { name?: string } | undefined)?.name ?? ''), stage: r && at('Stage') >= 0 ? shown(r, at('Stage')) : 'Profile' }; });
  const stageTable = program && PAX_ROUTES.includes(route);
  return {
    name,
    /* the programs' counts already leave out a deleted participant of the stage tables */
    total: () => (every ? every.total - (program && PAX_ROUTES.includes(route) ? 0 : Object.keys(removed).filter(gone).length) : rows.length),
    csv: async (ids) => {
      const head = cols.map(([l]) => csv(l)).join(',');
      const chosen = (id: string) => !gone(id) && (!ids || ids.has(id));
      if (!every) return { head, lines: rows.filter((r) => chosen(String(r.id))).map((r) => cols.map(([, i]) => { const t = shown(r, i); return csv(t === '—' ? '' : t); }).join(',')) };
      const file = await every.load();
      const stage = recEditsNow(`fx:${route}`);
      const at = new Map(file.cols.map((l, i) => [l, i + 1]));
      const end = recEditsNow('pax:end'), reached = recEditsNow('pax:reached');
      const list = file.rows.filter((r) => chosen(r[0]));
      if (stageTable) list.sort((a, b) => Number(end[a[0]]?.n ?? 0) - Number(end[b[0]]?.n ?? 0));
      return {
        head,
        lines: list.map((r) => {
          const e = paxEditById(r[0]);
          return cols.map(([l]) => {
            const key = EDITED[l];
            const edited = key ? e?.[key] : l === 'Labels' ? e?.labels?.join(', ') : l === 'Stage' ? (stage[r[0]]?.stage as string | undefined) : l === 'Reached at' ? (reached[r[0]]?.on as string | undefined) : undefined;
            return csv(edited ?? r[at.get(l) ?? -1] ?? '');
          }).join(',');
        }),
      };
    },
    assign: (ids, v) => ids.forEach((id) => { if (program) editPax(program, id, { assigned: v }); else editRec(`as:${route}`, id, 'assigned', v); }),
    label: (ids, v) => {
      let n = 0;
      ids.forEach((id) => {
        const s = labelsNow(id);
        if (s.includes(v)) return;
        n += 1;
        if (program) editPax(program, id, { labels: [...s, v] }); else labelsOf(id).add(v);
      });
      return n;
    },
    remove: (ids) => {
      const scopes = stageTable ? PAX_ROUTES.map((r) => `rm:${r}`) : [removedScope()];
      const undo = scopes.flatMap((sc) => ids.map((id) => editRec(sc, id, 'gone', true)));
      if (stageTable) undo.push(patchPax(program, people(ids), { deleted: true }));
      return () => {
        undo.reverse().forEach((u) => u());
        /* the prototype's Undo pushes the participants back at the end of the list */
        if (stageTable) [...ids].sort((a, b) => Number(a.replace(/\D/g, '')) - Number(b.replace(/\D/g, ''))).forEach((id) => editRec('pax:end', id, 'n', ++tail));
      };
    },
    stage: stageTable ? (ids, v) => {
      const who = people(ids);
      const undo = PAX_ROUTES.flatMap((r) => ids.map((id) => editRec(`fx:${r}`, id, 'stage', v)));
      undo.push(patchPax(program, who, { stage: v }));
      ids.forEach((id) => editRec('pax:reached', id, 'on', BULK_REACHED));
      return () => undo.reverse().forEach((u) => u());
    } : undefined,
  };
}

/** The bulk bar of the Schools, Majors and Study Abroad Documents tables. */
export function useBulkActions({ name, fixture, removed, view, onUpload }: { name: string; fixture: TableFixture | undefined; removed: Record<string, unknown>; view: string[] | null; onUpload?: (ids: string[], clear: () => void) => void }) {
  return useBulk({ model: fixtureModel(name, fixture, removed), view, onUpload });
}

/** The bulk bar of the Leads and Follow-ups tables, whose records are in the data layer. `columns` are the visible ones, `text` the exported value of a cell. */
export function useRecordBulk<R extends { id: string | number; labels: string[]; assigned: string }>({ name, resource, columns, text, view, allArchived, status, archive }: {
  name: string; resource: ResourceKey; columns: { key: string; label: string }[]; text: (key: string, r: R) => string; view: string[] | null; allArchived?: boolean;
  status?: (r: R, v: string) => R; archive?: (r: R, on: boolean) => R;
}) {
  const qc = useQueryClient();
  const key = resourceKey(resource);
  const all = () => qc.getQueryData<R[]>(key) ?? [];
  const change = (ids: string[], fn: (r: R) => R) => {
    const old = all(), set = new Set(ids);
    qc.setQueryData<R[]>(key, old.map((r) => (set.has(String(r.id)) ? fn(r) : r)));
    return () => { const was = new Map(old.map((r) => [r.id, r])); qc.setQueryData<R[]>(key, all().map((r) => (set.has(String(r.id)) ? was.get(r.id) ?? r : r))); };
  };
  const model: BulkModel = {
    name,
    total: () => all().length,
    csv: (ids) => ({
      head: columns.map((c) => csv(c.label)).join(','),
      lines: all().filter((r) => !ids || ids.has(String(r.id))).map((r) => columns.map((c) => { const t = text(c.key, r); return csv(t === '—' ? '' : t); }).join(',')),
    }),
    assign: (ids, v) => { change(ids, (r) => ({ ...r, assigned: v })); },
    label: (ids, v) => {
      const n = all().filter((r) => ids.includes(String(r.id)) && !r.labels.includes(v)).length;
      change(ids, (r) => (r.labels.includes(v) ? r : { ...r, labels: [...r.labels, v] }));
      return n;
    },
    remove: (ids) => {
      const old = all(), set = new Set(ids);
      qc.setQueryData<R[]>(key, old.filter((r) => !set.has(String(r.id))));
      return () => qc.setQueryData<R[]>(key, old);
    },
    status: status && ((ids, v) => change(ids, (r) => status(r, v))),
    archive: archive && ((ids, on) => change(ids, (r) => archive(r, on))),
  };
  return useBulk({ model, view, allArchived });
}
