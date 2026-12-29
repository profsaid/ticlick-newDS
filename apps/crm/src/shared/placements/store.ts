/**
 * Placements (prototype v1.11 → v1.17): the list every screen reads (View Placements, the wizard picker, duplicate check),
 * the records behind the table rows, and the one engine that draws the 3-step form, the preview and the PDF review.
 * State lives in memory, like the prototype. Table rows are written through the query cache.
 */
import { useSyncExternalStore } from 'react';
import type { QueryClient } from '@tanstack/react-query';
import { createPlacementEngine, type PlacementEnv, type PlacementValues } from '@/components/organisms/PlacementReview';
import { PLACEMENTS } from '@/components/molecules/PlacementCell';
import { COUNTRY_LIST } from '@/utils/geo';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.js?url';
import { resourceKey, type ResourceKey } from '@crm/data';
import type { TiclickApi } from '@crm/data/api';
import { bigToast, removedToast, toast } from '@crm/shared/toast/toast';

/* eslint-disable @typescript-eslint/no-explicit-any */
interface FixCell { k: string; [key: string]: any }
interface FixRow { id: string; cls: string; cells: FixCell[] }
interface Fix { rows: FixRow[]; [key: string]: unknown }

const OWNERS = ['Mohamed Saeed', 'Ahmad Al-Mashaikh', 'Saad Mohamed', 'Aya Alaa', 'Ehab Mutaweaa'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
/** `d Mon yyyy` */
const fmtDate = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
const HOSTS = ['Cedar Point', 'Six Flags', 'Hyatt Resort', 'Camp Pinewood'];
const SPON = ['CIEE', 'InterExchange', 'Camp America'];
const HOSTX: PlacementEnv['HOSTX'] = {};
const SPX: PlacementEnv['SPX'] = {};
const PL_LIST = PLACEMENTS as unknown as PlacementEnv['PL_LIST'];
const PROG_FALLBACK = ['Travel in Turkey', 'WT USA', 'English in UK', 'Internship', 'Camp Counselor', 'Summer Work & Travel', 'Au Pair USA', 'Teach Abroad', 'Volunteer in Spain', 'Hospitality in Dubai',
  'Engineering in Germany', 'Business in the UK', 'Medicine in Hungary', 'Design in Italy', 'Computer Science in the Netherlands', 'Fashion in France', 'Law in Ireland', 'Architecture in Spain'];

export interface PlacementRecord { id: string; code: string; st: string; apps: string; v: PlacementValues; pl: PlacementEnv['PL_LIST'][number] }

/** What the app (Ask Tia, mounted once) plugs in: its data client, its people and the chat. */
export interface PlacementHost {
  qc: QueryClient;
  api: TiclickApi;
  go: (path: string) => void;
  programs: () => string[];
  leads: PlacementEnv['leads'];
  participants: PlacementEnv['participants'];
  participantFields: PlacementEnv['participantFields'];
  wantKind: () => string;
  hint: (m: string) => void;
  chatOpen: () => boolean;
  changed: (batch: any) => void;
  confirm: (batch: any) => void;
  sfx: (kind: 'tick') => void;
}
let host: PlacementHost | null = null;
export const bindPlacements = (h: PlacementHost) => { host = h; };

let rev = 0;
const subs = new Set<() => void>();
const bump = () => { rev += 1; subs.forEach((f) => f()); };
/** Re-render when a placement is added, edited or undone. */
export const usePlacementsRev = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => rev);

const added: PlacementRecord[] = [];
let uidN = 0;
const uidT = () => Date.now().toString(36) + (uidN++).toString(36);

let pdfLib: Promise<any> | null = null;
const loadPdf = () => pdfLib || (pdfLib = import('pdfjs-dist').then((m: any) => {
  const L = m.getDocument ? m : m.default;
  L.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
  return L;
}).catch(() => { pdfLib = null; throw Error('lib'); }));

const env: PlacementEnv = {
  HOSTS, SPON, HOSTX, SPX, PL_LIST,
  programs: () => { const p = host?.programs() ?? []; return p.length ? p : PROG_FALLBACK; },
  owners: () => [...OWNERS],
  countries: COUNTRY_LIST,
  added: () => added,
  leads: () => host?.leads() ?? [],
  participants: () => host?.participants() ?? [],
  participantFields: () => host?.participantFields() ?? [],
  wantKind: () => host?.wantKind() ?? '',
  today,
  fmtD: (d) => (d ? fmtDate(d) : ''),
  toast: (m) => toast(m),
  hint: (m) => host?.hint(m),
  /* prototype `undoToast`: the red card for deletes, the green one otherwise; Undo answers "Undone" */
  undoToast: (msg, undo, label) => {
    const run = () => { undo(); toast('Undone'); };
    if (/Trash|deleted|removed/.test(msg)) removedToast(msg, run, { undoLabel: label }); else bigToast(msg, run, { undoLabel: label });
  },
  sfx: (k) => host?.sfx(k),
  loadPdf,
  chatOpen: () => host?.chatOpen() ?? false,
  changed: (b) => host?.changed(b),
  confirm: (b) => host?.confirm(b),
  save: (b) => { void save(b); },
};

export const placements = createPlacementEngine(env);

/* ---------- table rows ---------- */
const table = async (resource: string): Promise<{ key: ReturnType<typeof resourceKey>; data: Fix } | null> => {
  if (!host) return null;
  const key = resourceKey(resource as ResourceKey);
  host.qc.setQueryDefaults(key, { staleTime: Infinity });
  const data = (host.qc.getQueryData(key) ?? await host.qc.fetchQuery({ queryKey: key, queryFn: () => host!.api.get(resource as ResourceKey) })) as Fix;
  return { key, data };
};
const setRows = (key: ReturnType<typeof resourceKey>, fn: (rows: FixRow[]) => FixRow[]) => host?.qc.setQueryData(key, (cur: Fix | undefined) => (cur ? { ...cur, rows: fn(cur.rows) } : cur));

const copy = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const txtC = (v?: string): FixCell => (v && v !== '—' ? { k: 'txt', t: v, cls: 'cell' } : { k: 'dash', t: '—' });

/** Prototype `plCells`: the 14 cells of a Placements row. */
function plCells(f: Fix, r: { v: PlacementValues; st?: string; apps?: string }): FixCell[] {
  const v = r.v, mo = (d: string) => new Date(`${d}T00:00`).toLocaleString('en', { month: 'short' });
  const base = f.rows[f.rows.length - 1];
  const st = r.st || 'Available';
  const pill = f.rows.map((x) => x.cells[9]).find((c) => c?.t === st);
  return [
    { k: 'txt', t: v.pos, cls: 'cell text-grey-900' }, txtC(v.host), txtC(v.spon || '—'), txtC(placements.coOf(v)?.cctry || v.hcountry || 'United States'), txtC(v.eng || '—'), txtC(v.gen || 'Any'),
    txtC(placements.housed(v) && v.dep ? `$${v.dep}` : '—'), txtC(v.start ? `${mo(v.start)}–${mo(v.end2 || v.end)}` : '—'), txtC(placements.wageTx(v) || '—'),
    pill ? copy(pill) : { k: 'pill', t: st, cls: 'pill bg-grey-100 text-grey-700', ico: '' }, txtC(placements.rentTx(v) || '—'),
    { k: 'txt', t: v.open || '—', cls: '' }, { k: 'txt', t: r.apps || '0', cls: '' }, copy(base.cells[base.cells.length - 1]),
  ];
}

/** Prototype `plNew`: a new host company or sponsor is added with its placement. Returns the undo. */
async function plNew(v: PlacementValues) {
  const un: (() => void)[] = [];
  if (placements.hostNew(v)) {
    const name = v.host as string;
    const row = await table('host-companies');
    const id = uidT();
    const base = row?.data.rows[0];
    const cell = (x?: string): FixCell => (x ? txtC(x) : { k: 'dash', t: '—' });
    if (row && base) {
      const cells = [{ ...copy(base.cells[0]), name, sub: '' }, ...['cweb', 'hcn', 'hct', 'hcem', 'hcph', 'cad1', 'cad2', 'ccity', 'cstate', 'cctry', 'czip', 'over'].map((k) => cell(v[k])), copy(base.cells[base.cells.length - 1])];
      setRows(row.key, (rows) => [{ ...copy(base), id, cells }, ...rows]);
    }
    HOSTS.push(name); HOSTX[name] = Object.fromEntries(placements.COK.map((k) => [k, v[k] || '']));
    un.push(() => { const i = HOSTS.indexOf(name); if (i > -1) HOSTS.splice(i, 1); delete HOSTX[name]; if (row) setRows(row.key, (rows) => rows.filter((r) => r.id !== id)); });
  }
  if (placements.sponNew(v)) {
    const name = v.spon as string;
    SPON.push(name); SPX[name] = v.slogo || null;
    un.push(() => { SPON.splice(SPON.indexOf(name), 1); delete SPX[name]; });
  }
  return () => un.forEach((f) => f());
}

/** Prototype `FL.placement.create`: the record, its table row and its entry in the list. Returns the undo. */
export async function createPlacement(v: PlacementValues): Promise<() => void> {
  const unNew = await plNew(v);
  const t = await table('all-placements');
  const r = { id: uidT(), code: `#PL-${105 + added.length}`, st: 'Available', apps: '0', v: { ...v } } as PlacementRecord;
  r.pl = placements.plRec(v, `PLT${r.id}`);
  added.unshift(r); PL_LIST.push(r.pl);
  if (t) { const row: FixRow = { id: `plc_${r.id}`, cls: t.data.rows[0]?.cls ?? '', cells: plCells(t.data, r) }; setRows(t.key, (rows) => [row, ...rows]); }
  bump();
  return () => {
    const k = added.indexOf(r); if (k > -1) added.splice(k, 1);
    const j = PL_LIST.indexOf(r.pl); if (j > -1) PL_LIST.splice(j, 1);
    if (t) setRows(t.key, (rows) => rows.filter((x) => x.id !== `plc_${r.id}`));
    unNew(); bump();
  };
}

/* ---------- the 4 sample rows, with sample details so the preview and the form are not empty (prototype `PLX`) ---------- */
const S0: any[][] = [
  ['Seasonal', 'CIEE', 'Intermediate', 'Any', 15, 'Hourly', '85', 300, '12', 'Serve guests at the park restaurants, prepare simple meals and keep the food area clean.', 'Able to stand for a full shift. Weekend and evening shifts are required.', 'Customer service, Teamwork, Food safety', '40 hours'],
  ['Seasonal', 'InterExchange', 'Upper intermediate', 'Any', 16, 'Hourly', '90', 250, '6', 'Watch the pools and water rides, enforce the safety rules and help guests in the water area.', 'Swim test and lifeguard training on arrival.', 'Swimming, First aid, Attention to detail', '38 hours'],
  ['Seasonal', 'CIEE', 'Intermediate', 'Female', 14.5, 'Hourly', '110', 300, '10', 'Clean guest rooms and shared areas, change linens and restock supplies.', 'Able to lift up to 15 kg and work on weekends.', 'Housekeeping, Time management', '40 hours'],
  ['Seasonal', 'Camp America', 'Advanced', 'Any', '', '', '', '', '15', 'Lead daily activities for a group of campers and look after their safety and wellbeing.', 'Experience with children. Lives at the camp during the season.', 'Leadership, Working with children, Communication', '48 hours'],
];
const iso = (s: string) => { const m = /^(\d{1,2}) (\w{3})\w* (\d{4})$/.exec(s); if (!m) return ''; const mo = MONTHS.indexOf(m[2]) + 1; return `${m[3]}-${String(mo).padStart(2, '0')}-${m[1].padStart(2, '0')}`; };
let plx: PlacementRecord[] | null = null;
const samples = () => plx || (plx = S0.map((x, i) => {
  const p = PL_LIST[i], L = env.programs();
  const pr = L.find((o) => (i === 3 ? /camp/i.test(o) : /summer work/i.test(o))) || L[0];
  return {
    id: `sample-${i}`, code: `#PL-${101 + i}`, st: i === 2 ? 'Full' : 'Available', apps: ['8', '6', '10', '4'][i], pl: p,
    v: {
      prog: pr, host: p.host, loc: `${p.city}, ${p.state}`, ptype: x[0], spon: x[1], eng: x[2], gen: x[3], wage: x[4] && String(x[4]), wper: x[5], rent: x[6], rper: x[6] ? 'Weekly' : '', dep: x[7] && String(x[7]), open: x[8], pos: p.pos,
      desc: x[9], reqs: x[10], skills: x[11], hours: x[12], start: iso(p.start), start2: iso(p.start), end: iso(p.end), end2: iso(p.end), hous: 'Yes', hname: `${p.host} staff housing`,
      hdesc: 'Shared rooms close to the workplace, with a kitchen and laundry.', ppr: '3', util: 'Included', ha1: '100 Staff Housing Road', hcity: p.city, hstate: p.state, hcountry: 'United States', ...(i === 3 ? { _wage: '$1,800', _rent: 'Included' } : {}),
    },
  };
}));
/** Row id in the table → its record (prototype `plAt`). */
export function placementAt(rowId: string): PlacementRecord | undefined {
  if (rowId.startsWith('plc_')) return added.find((r) => `plc_${r.id}` === rowId);
  return rowId.startsWith('np_') ? samples()[+rowId.split('-').pop()!] : undefined;
}

export const editPlacement = (t: PlacementRecord) => placements.plEdit(t);

/** Prototype `plSave`: Submit from View Placements. */
async function save(b: any) {
  const v = b.rows[0].v as PlacementValues;
  if (b.edit) {
    const t = b.edit as PlacementRecord, old = { v: t.v, pl: { ...t.pl } };
    const un = await plNew(v);
    const tb = await table('all-placements');
    const rowId = t.id.startsWith('sample-') ? null : `plc_${t.id}`;
    const match = (r: FixRow) => (rowId ? r.id === rowId : r.id.startsWith('np_') && r.id.endsWith(`-${t.id.slice(7)}`));
    const before = tb?.data.rows.find(match)?.cells;
    t.v = { ...v }; Object.assign(t.pl, placements.plRec(v, t.pl.id));
    if (tb) { const cells = plCells(tb.data, t); setRows(tb.key, (rows) => rows.map((r) => (match(r) ? { ...r, cells } : r))); }
    bump();
    env.undoToast('Placement updated', () => {
      un(); t.v = old.v; Object.assign(t.pl, old.pl);
      if (tb && before) setRows(tb.key, (rows) => rows.map((r) => (match(r) ? { ...r, cells: before } : r)));
      bump();
    });
    return;
  }
  const undo = await createPlacement(v);
  openAfterSave('all-placements', 1);
  b.rows.forEach((r: any) => { r.saved = true; });
  env.undoToast(`Placement added · ${v.pos}`, () => { undo(); b.rows.forEach((r: any) => { r.saved = false; }); });
}

/** Prototype `bkSave`: go to the list and flash the first `n` rows. */
export function openAfterSave(path: string, n: number) {
  host?.go(path);
  window.setTimeout(() => {
    [...document.querySelectorAll('#page tbody tr[data-id]')].forEach((tr, i) => { if (i < n) tr.classList.add('tia-flash'); });
  }, 700);
}
