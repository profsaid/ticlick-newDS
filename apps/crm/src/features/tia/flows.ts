import type { TiaField } from '@/components/organisms/AskTia';
import { EMAIL_RE, fmtDate, today, type Rich } from './data';

/**
 * The "Add …" flows of Ask Tia (prototype v1.3 `FL`): participant, appointment, task, reminder, placement, invoice.
 * Each is the same shape: a question sheet, a form, a confirm card, a result card. Only the data differs, so they are described here as data.
 */
export type FlowKind = 'participant' | 'appointment' | 'task' | 'reminder' | 'placement' | 'invoice';

/** What the flows read from the app (the people, programs, hosts and products come from the app's own resources). */
export interface FlowCtx {
  me: string;
  programs: string[];
  /** Newest active leads (first 8). */
  leadNames: string[];
  /** The lead on screen, if any. */
  ctxLead?: string;
  /** The team (task assignees, appointment hosts). */
  staff: string[];
  /** People a reminder or an invoice goes to. */
  people: string[];
  hosts: string[];
  products: [string, number][];
}

export interface FlowField {
  k: string;
  l: string;
  t: 'text' | 'email' | 'dd' | 'date' | 'time' | 'num' | 'area';
  req?: boolean;
  ph?: string;
  opts?: (c: FlowCtx) => string[];
  /** Date field: not before today. */
  min?: boolean;
}
export type FlowValues = Record<string, string>;

export const ENG_LV = ['Beginner', 'Lower intermediate', 'Intermediate', 'Upper intermediate', 'Advanced'];
export const money = (n: number) => `$${n.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const pName = (p: string) => p.split(' — $')[0];
const F = (k: string, l: string, t: FlowField['t'], o?: Partial<FlowField>): FlowField => ({ k, l, t, ...o });
const prodOpts = (c: FlowCtx) => c.products.map((p) => `${p[0]} — ${money(p[1])}`);

export interface FlowDef {
  title: string;
  steps: string[];
  intro: string;
  /** The route Tia opens when it is done. */
  go: string;
  ask?: (c: FlowCtx) => { q: string; opts: string[] }[];
  pre?: (a: string[]) => FlowValues;
  fields: FlowField[];
  defaults?: FlowValues;
  conf: (v: FlowValues) => string;
  say: (v: FlowValues, c: FlowCtx) => Rich;
  /** Invoice only: the total under the fields follows the form. */
  total?: (v: FlowValues, c: FlowCtx) => number;
}

export const FL: Record<FlowKind, FlowDef> = {
  participant: {
    title: 'New participant', steps: ['Reading your message', 'Checking active programs'], go: 'all-participants',
    intro: "Fill in the details — I'll invite them once you confirm.",
    ask: (c) => [{ q: 'Which program is the participant joining?', opts: c.programs.slice(0, 4) }],
    pre: (a) => ({ prog: a[0] }),
    fields: [
      F('fn', 'First name', 'text', { req: true }), F('ln', 'Last name', 'text', { req: true }), F('e', 'Email', 'email', { req: true }),
      F('p', 'Phone Number', 'text', { ph: '+20 10 0000 0000' }), F('prog', 'Program', 'dd', { req: true, opts: (c) => c.programs }),
      F('lead', 'Existing lead to link (optional)', 'dd', { opts: (c) => ['None', ...c.leadNames] }),
    ],
    conf: (v) => `Create participant — ${v.fn} ${v.ln}`,
    say: (v) => ['Review — the invitation goes to ', { b: v.e }, ' on confirm.'],
  },
  appointment: {
    title: 'New appointment', steps: ['Reading your message', 'Checking the calendar'], go: 'lead',
    intro: "A couple of quick questions, then I'll set it up.",
    ask: (c) => [{ q: 'Is it online or onsite?', opts: ['Online', 'Onsite'] }, { q: 'Who is the appointment with?', opts: whoOpts(c).slice(0, 4) }],
    pre: (a) => ({ type: a[0], who: a[1] }),
    fields: [
      F('who', 'With', 'dd', { req: true, opts: whoOpts }), F('type', 'Type', 'dd', { req: true, opts: () => ['Online', 'Onsite'] }),
      F('title', 'Title', 'text', { req: true, ph: 'e.g. Visa interview prep' }), F('date', 'Date', 'date', { req: true, min: true }), F('time', 'Time', 'time', { req: true }),
      F('host', 'Host (optional)', 'dd', { opts: (c) => ['Me', ...c.staff] }), F('link', 'Meeting link (optional)', 'text', { ph: 'https://…' }), F('notes', 'Notes (optional)', 'area'),
    ],
    conf: (v) => `Add appointment — ${v.title}`,
    say: (v) => ['Review the appointment with ', { b: v.who }, '.'],
  },
  task: {
    title: 'New task', steps: ['Reading your message', 'Checking boards and statuses'], go: 'tasks',
    intro: 'Two quick questions, then the task is ready.',
    ask: (c) => [{ q: 'Which status should it start in?', opts: ['Open', 'In progress'] }, { q: 'Who should it be assigned to?', opts: c.staff }],
    pre: (a) => ({ status: a[0], to: a[1] }),
    fields: [
      F('name', 'Task name', 'text', { req: true }), F('board', 'Board', 'dd', { opts: () => ['Default Workspace'] }),
      F('status', 'Status', 'dd', { req: true, opts: () => ['Open', 'In progress', 'Overdue', 'Closed'] }), F('to', 'Assigned to', 'dd', { req: true, opts: (c) => c.staff }),
      F('due', 'Due date', 'date', { min: true }), F('pri', 'Priority', 'dd', { opts: () => ['Low', 'Medium', 'High', 'Urgent'] }), F('desc', 'Description (optional)', 'area'),
    ],
    defaults: { pri: 'Medium' },
    conf: (v) => `Create task — ${v.name}`,
    say: (v) => ['Review — it goes to ', { b: v.to }, '.'],
  },
  reminder: {
    title: 'New reminder', steps: ['Reading your message', 'Checking channels'], go: 'reminders',
    intro: 'One quick question, then the reminder is ready.',
    ask: () => [{ q: 'Which channel should I use?', opts: ['WhatsApp', 'Email', 'SMS', 'Push Notification'] }],
    pre: (a) => ({ ch: a[0] }),
    fields: [
      F('to', 'Send to', 'dd', { req: true, opts: (c) => c.people }), F('date', 'When', 'date', { req: true, min: true }), F('time', 'Time', 'time', { req: true }),
      F('ch', 'Channel', 'dd', { req: true, opts: () => ['WhatsApp', 'Email', 'SMS', 'Push Notification'] }), F('msg', 'Message', 'area', { req: true }), F('name', 'Reminder name (optional)', 'text'),
    ],
    conf: (v) => `Schedule reminder — ${v.name || v.to}`,
    say: (v) => ['Review — goes out on ', { b: fmtDate(v.date) }, '.'],
  },
  placement: {
    title: 'New placement', steps: ['Reading your message', 'Checking programs and host companies'], go: 'all-placements',
    intro: 'One quick question, then the placement is ready.',
    ask: (c) => [{ q: 'Which program is this placement for?', opts: c.programs.slice(0, 4) }],
    pre: (a) => ({ prog: a[0] }),
    fields: [
      F('prog', 'Program', 'dd', { req: true, opts: (c) => c.programs }), F('pos', 'Position', 'text', { req: true }),
      F('ptype', 'Position type', 'dd', { opts: () => ['Full-time', 'Part-time', 'Seasonal'] }), F('start', 'Start window', 'date', { req: true }), F('end', 'End window', 'date', { req: true }),
      F('eng', 'Language level', 'dd', { opts: () => ENG_LV }), F('gen', 'Gender', 'dd', { opts: () => ['Any', 'Male', 'Female'] }),
      F('host', 'Host company', 'dd', { req: true, opts: (c) => c.hosts }), F('loc', 'Location', 'text', { ph: 'City, state' }), F('dl', 'Application deadline', 'date'), F('ex', 'Extras (optional)', 'area'),
    ],
    defaults: { eng: 'Intermediate', gen: 'Any', ptype: 'Seasonal' },
    conf: (v) => `Create placement — ${v.pos}`,
    say: (v) => ['Review the placement at ', { b: v.host }, '.'],
  },
  invoice: {
    title: 'New invoice', steps: ['Reading your message', 'Checking products and prices'], go: 'accounting',
    intro: 'One quick question, then the invoice is ready.',
    ask: (c) => [{ q: 'Which product is the invoice for?', opts: prodOpts(c).slice(0, 4) }],
    pre: (a) => ({ prod: a[0] }),
    fields: [
      F('to', 'Customer', 'dd', { req: true, opts: (c) => c.people }), F('prod', 'Product', 'dd', { req: true, opts: prodOpts }), F('qty', 'Quantity', 'num', { req: true }),
      F('due', 'Due date', 'date', { req: true, min: true }), F('disc', 'Discount % (optional)', 'num'),
    ],
    defaults: { qty: '1', disc: '0' },
    total: (v, c) => {
      const p = c.products.find((x) => x[0] === pName(v.prod || ''));
      const q = Math.max(0, +v.qty || 0), d = Math.min(100, Math.max(0, +v.disc || 0));
      return p ? p[1] * q * (1 - d / 100) : 0;
    },
    conf: (v) => `Issue invoice — ${v.to}`,
    say: (v, c) => ['Review — total ', { b: money(FL.invoice.total!(v, c)) }, '.'],
  },
};

function whoOpts(c: FlowCtx) { return [...new Set([...(c.ctxLead ? [c.ctxLead] : []), ...c.leadNames])]; }

/** The fields of a flow as the design system's form fields, with the answers filled in. */
export function flowFields(kind: FlowKind, c: FlowCtx, pre: FlowValues = {}): TiaField[] {
  const d = FL[kind];
  const p = { ...(d.defaults ?? {}), ...pre };
  return d.fields.map((f): TiaField => {
    const base = { key: f.k, label: f.l, required: !!f.req };
    if (f.t === 'dd') { const o = f.opts?.(c) ?? []; return { ...base, kind: 'select', options: o, value: p[f.k] || o[0] || '', menuField: f.l.replace(/ \(optional\)$/, '') }; }
    if (f.t === 'area') return { ...base, kind: 'textarea', maxLength: 500, value: p[f.k] ?? '' };
    return { ...base, kind: f.t === 'num' ? 'number' : f.t, placeholder: f.ph, min: f.min ? today() : undefined, value: p[f.k] ?? '' };
  });
}

/** Prototype `checkV`: required, email, number, "today or later", end after start. Returns the message per field key. */
export function checkFlow(kind: FlowKind, v: FlowValues): Record<string, string> {
  const er: Record<string, string> = {};
  FL[kind].fields.forEach((f) => {
    const x = (v[f.k] ?? '').trim();
    let msg = '';
    if (f.req && !x) msg = 'This field is required';
    else if (f.t === 'email' && x && !EMAIL_RE.test(x.toLowerCase())) msg = 'Enter a valid email, like name@mail.com';
    else if (f.t === 'num' && x && (Number.isNaN(+x) || +x < (f.k === 'qty' ? 1 : 0))) msg = f.k === 'qty' ? 'Enter a quantity of 1 or more' : 'Enter a valid number';
    else if (f.min && x && x < today()) msg = 'Pick today or a later date';
    if (f.k === 'end' && x && v.start && x < v.start) msg = 'End must be after the start';
    if (msg) er[f.k] = msg;
  });
  return er;
}

/** Record kinds → header icon, result title and sub line (prototype `CK`). */
export const CK: Record<string, { ttl: string; sub: string; ic: string; person?: boolean }> = {
  lead: { ttl: 'Lead created', sub: 'Congrats — a new lead is in your list.', ic: 'user', person: true },
  participant: { ttl: 'Participant created', sub: 'Congrats — the invitation is on its way.', ic: 'user', person: true },
  appointment: { ttl: 'Appointment scheduled', sub: 'All set — it is on the calendar.', ic: 'cal' },
  task: { ttl: 'Task created', sub: 'All set — it is on the board.', ic: 'task' },
  reminder: { ttl: 'Reminder scheduled', sub: 'All set — it will go out on time.', ic: 'bell' },
  placement: { ttl: 'Placement created', sub: 'All set — it is open for applications.', ic: 'building' },
  invoice: { ttl: 'Invoice issued', sub: 'All set — it is in Accounting.', ic: 'receipt' },
  note: { ttl: 'Note added', sub: 'All set — it is on the lead.', ic: 'note' },
  fu: { ttl: 'Follow-up set', sub: 'All set — it is on the lead.', ic: 'cal' },
  assign: { ttl: 'Leads assigned', sub: 'All set — the owner is updated.', ic: 'user' },
  export: { ttl: 'Sheet ready', sub: 'Downloaded — Excel and CSV files.', ic: 'download' },
};

/** The line under the name on the result card, and its chips (prototype `CARDS`). `code` is the id the record got (TSK-…, #INV-…). */
export function flowCard(kind: FlowKind, v: FlowValues, c: FlowCtx, code = ''): { name: string; meta: string; chips: string[] } {
  switch (kind) {
    case 'participant': return { name: `${v.fn} ${v.ln}`.trim(), meta: v.e, chips: [v.prog, 'Invitation sent'] };
    case 'appointment': return { name: v.title, meta: `${fmtDate(v.date)} · ${v.time} · with ${v.who}`, chips: [v.type, 'Pending Schedule'] };
    case 'task': return { name: v.name, meta: `${code}${v.due ? ` · due ${fmtDate(v.due)}` : ''}`, chips: [v.status, v.pri || 'Medium', v.to] };
    case 'reminder': return { name: v.name || `Reminder to ${v.to}`, meta: `${fmtDate(v.date)} · ${v.time}`, chips: [v.ch, v.to, 'Scheduled'] };
    case 'placement': return { name: v.pos, meta: v.host + (v.loc ? ` · ${v.loc}` : ''), chips: [v.prog, v.ptype || 'Seasonal', 'Available'] };
    default: return { name: `Invoice for ${v.to}`, meta: `${code} · due ${fmtDate(v.due)}`, chips: [money(FL.invoice.total!(v, c)), 'Unpaid'] };
  }
}
