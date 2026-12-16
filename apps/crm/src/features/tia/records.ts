import { fmtDate, today } from './data';
import { pName, type FlowValues } from './flows';

/**
 * Rows Ask Tia adds to the table resources (tasks, reminders, invoices, placements, participants).
 * Every table is a "fixture" (`{ cols, rows: [{ id, cls, cells }] }`): the new row is a copy of the first row with the cells filled in by column name.
 */
export interface FixCell { k: string; [key: string]: any } // eslint-disable-line @typescript-eslint/no-explicit-any
export interface FixRow { id: string; cls: string; cells: FixCell[] }
export interface Fix { cols: { label: string }[]; rows: FixRow[]; [key: string]: unknown }

const copy = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const idx = (f: Fix, label: string) => f.cols.findIndex((c) => c.label === label);
const stamp = () => Date.now().toString(36);
export const programSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** The pill class a status already has in this table (so "Scheduled" looks like the other "Scheduled" tags). */
const pillCls = (f: Fix, i: number, text: string) => f.rows.map((r) => r.cells[i]).find((c) => c?.t === text)?.cls as string | undefined;
const fcCls = (f: Fix, i: number, v: string) => f.rows.map((r) => r.cells[i]).find((c) => c?.v === v)?.pcls as string | undefined;

function setCell(row: FixRow, i: number, patch: Partial<FixCell>) { if (i >= 0 && row.cells[i]) Object.assign(row.cells[i], patch); }
const setFc = (f: Fix, row: FixRow, i: number, v: string) => { const c = row.cells[i]; if (!c) return; c.v = v; c.tags = v ? [v] : []; const cls = fcCls(f, i, v); if (cls) c.pcls = cls; };

export interface NewRow { row: FixRow; code: string }

export function taskRow(f: Fix, v: FlowValues, me: string): NewRow | null {
  const base = f.rows[0]; if (!base) return null;
  const row = copy(base); row.id = `TIA${stamp()}`;
  const mx = Math.max(0, ...f.rows.map((r) => +String(r.cells[idx(f, 'Task Name')]?.b ?? '').split('-').pop()! || 0));
  const code = `TSK-26-${String(mx + 1).padStart(4, '0')}`;
  setCell(row, idx(f, 'Created by'), { name: me });
  setCell(row, idx(f, 'Task Name'), { a: v.name, b: code });
  setCell(row, idx(f, 'Date'), { t: fmtDate(today()) });
  setCell(row, idx(f, 'Due Date'), { t: v.due ? fmtDate(v.due) : '—' });
  setFc(f, row, idx(f, 'Status'), v.status);
  setFc(f, row, idx(f, 'Priority'), v.pri || 'Medium');
  setCell(row, idx(f, 'Assigned to'), { name: v.to });
  return { row, code };
}

export function reminderRow(f: Fix, v: FlowValues): NewRow | null {
  const base = f.rows[0]; if (!base) return null;
  const row = copy(base); row.id = `TIA${stamp()}`;
  setCell(row, idx(f, 'Recipient'), { name: v.to });
  setCell(row, idx(f, 'Program'), { t: 'Summer Work & Travel 2027' });
  setCell(row, idx(f, 'Channel'), { t: v.ch });
  setCell(row, idx(f, 'Reminder Name'), { t: v.name || 'Custom reminder' });
  setCell(row, idx(f, 'Reminder Type'), { t: 'Other rules' });
  setCell(row, idx(f, 'Sent At'), { t: `${fmtDate(v.date)}, ${v.time}` });
  const si = idx(f, 'Status');
  setCell(row, si, { t: 'Scheduled', cls: pillCls(f, si, 'Scheduled') ?? row.cells[si]?.cls });
  return { row, code: '' };
}

export function invoiceRow(f: Fix, v: FlowValues, total: number, n: number): NewRow | null {
  const base = f.rows[0]; if (!base) return null;
  const row = copy(base); row.id = `TIA${stamp()}`;
  const code = `#INV-26-0${n}`;
  setCell(row, idx(f, 'Invoice'), { t: code });
  setCell(row, idx(f, 'Customer'), { name: v.to });
  setCell(row, idx(f, 'Email'), { t: `${v.to.split(' ')[0].toLowerCase()}@mail.example` });
  setCell(row, idx(f, 'Created'), { t: fmtDate(today()) });
  setCell(row, idx(f, 'Due Date'), { t: fmtDate(v.due) });
  setCell(row, idx(f, 'Products'), { t: pName(v.prod) });
  setCell(row, idx(f, 'Amount ($)'), { t: total.toFixed(2) });
  setCell(row, idx(f, 'Balance Due ($)'), { t: total.toFixed(2) });
  const si = idx(f, 'Status');
  setCell(row, si, { t: 'Unpaid', cls: pillCls(f, si, 'Unpaid') ?? row.cells[si]?.cls });
  return { row, code };
}

export function placementRow(f: Fix, v: FlowValues): NewRow | null {
  const base = f.rows[0]; if (!base) return null;
  const row = copy(base); row.id = `TIA${stamp()}`;
  const mo = (d: string) => new Date(`${d}T00:00`).toLocaleString('en', { month: 'short' });
  setCell(row, idx(f, 'Position'), { t: v.pos });
  setCell(row, idx(f, 'Company'), { t: v.host });
  setCell(row, idx(f, 'Sponsor'), { t: '—' });
  setCell(row, idx(f, 'Country'), { t: 'United States' });
  setCell(row, idx(f, 'English Lvl'), { t: v.eng || '—' });
  setCell(row, idx(f, 'Gender Preference'), { t: v.gen || 'Any' });
  setCell(row, idx(f, 'Deposit'), { t: '—' });
  setCell(row, idx(f, 'Availability'), { t: `${mo(v.start)}–${mo(v.end)}` });
  setCell(row, idx(f, 'Wage'), { t: '—' });
  const si = idx(f, 'Status');
  setCell(row, si, { t: 'Available', cls: pillCls(f, si, 'Available') ?? row.cells[si]?.cls });
  setCell(row, idx(f, 'Rent'), { t: '—' });
  setCell(row, idx(f, 'Slots'), { t: '—' });
  setCell(row, idx(f, 'Applications'), { t: '0' });
  return { row, code: '' };
}

/** A participant of one program: name and contact filled in, everything else left empty. */
export function participantRow(f: Fix, v: FlowValues, n: number): NewRow | null {
  const base = f.rows[0]; if (!base) return null;
  const row = copy(base); row.id = `TIAP${stamp()}`;
  const name = `${v.fn} ${v.ln}`.trim(), em = v.e.toLowerCase();
  const code = `#APP-${2610128 + n}`;
  const dash = { k: 'dash', t: '—' } as FixCell;
  f.cols.forEach((c, i) => {
    const cell = row.cells[i];
    switch (c.label) {
      case 'Participant': setCell(row, i, { a: name, b: code }); break;
      case 'Email': setCell(row, i, { v: em, lab: `Copy Email ${em}` }); break;
      case 'Phone Number': if (v.p) setCell(row, i, { v: v.p, lab: `Copy Phone Number ${v.p}` }); else row.cells[i] = { ...dash }; break;
      case 'Programs Enrolled': setCell(row, i, { items: [v.prog] }); break;
      case 'Enrolled Date': setCell(row, i, { t: fmtDate(today()) }); break;
      case 'Actions': case 'Stage': break;
      case 'Date of Birth': case 'Application': case 'Invoice': case 'WhatsApp Number': row.cells[i] = { ...dash }; break;
      case 'Payments': row.cells[i] = { k: 'num', t: '$0' }; break;
      case 'Arrival Flight': case 'Return Flight': if (cell) { cell.id = row.id; cell.fl = null; } break;
      case 'Refer': row.cells[i] = { k: 'txt', t: '—', cls: 'cell' }; break;
      default: if (cell?.k === 'fc') { cell.v = ''; cell.tags = []; cell.lab = cell.lab ?? ''; } break;
    }
  });
  return { row, code };
}

