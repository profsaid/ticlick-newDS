import { FC_CODES } from '@/components/molecules/CountryCodePicker';
import { tiaSound, tiaSparks, TiaVoice, type TiaChat, type TiaMessage, type TiaPart, type TiaPhase, type TiaReplyMessage, type TiaView, type TiaAction, type TiaField, type TiaValues, type TiaVoiceHost } from '@/components/organisms/AskTia';
import { createdOf, dayAdd, daysLate, esc, fmtD, ownerOf, parseD, phoneOf, progOf, stOf, today, type TiaFollowUpRow, type TiaLead, type TiaNote } from './data';
import { chipsFor, routeIntent } from './intents';

/** What the controller needs from the app around it. Provided fresh on every render by `TiaProvider`. */
export interface TiaEnv {
  /** The signed-in user (the prototype's `ME`). */
  me: string;
  getLeads: () => TiaLead[];
  /** Change the leads through the data layer's cache (every screen that shows them refreshes). */
  updateLeads: (fn: (l: TiaLead[]) => TiaLead[]) => void;
  getFollowUps: () => TiaFollowUpRow[];
  navigate: (to: string) => void;
  /** Which screen is open: the Leads table, a lead's profile (with its id), or something else. */
  route: () => { name: 'leads' | 'lead' | 'other'; leadId?: string };
  selection: () => string[];
  setSelection: (ids: string[]) => void;
  setStatusFilter: (s: string | null) => void;
  toast: (msg: string) => void;
  /** The table card / page card, for the "Tia touched it" light. */
  tableCard: () => HTMLElement | null;
  pageCard: () => HTMLElement | null;
  /** Programs offered in the new-lead form. */
  programs: () => string[];
  glow: TiaVoiceHost['glow'];
}

export interface TiaState {
  open: boolean;
  view: TiaView;
  messages: TiaMessage[];
  busy: TiaPhase | null;
  error: boolean;
  voice: boolean;
  mic: boolean;
  recording: boolean;
  value: string;
  hint: string;
  speakingId: string | null;
  /** Overdue count of the once-a-day peek, `null` = not showing. */
  peek: number | null;
}

export const TIA_CHATS: TiaChat[] = [{ title: 'Give me a summary for today.', day: 'Today' }, { title: 'Which leads are Qualified?', day: 'Today' }, { title: 'Help me add a new lead.', day: '25 Nov' }];
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const emailError = (v: string) => (EMAIL.test(v) ? '' : 'Enter a valid email, like name@mail.com');
const parsePhone = (v: string): [string, string] | null => {
  const x = v.replace(/[\s()-]/g, '');
  if (!x) return null;
  const c = [...FC_CODES].sort((a, b) => b[0].length - a[0].length).find((k) => x.startsWith(k[0]));
  return c ? [c[0], x.slice(c[0].length)] : ['+20', x.replace(/^\+/, '')];
};
const digitsEnd = (v: string) => v.replace(/\D/g, '').slice(-9);

/** Light round what Tia touched, for 2.7 s (`.tia-touch`). */
export function touch(el: HTMLElement | null) {
  if (!el) return;
  el.classList.remove('tia-touch');
  void el.offsetWidth;
  el.classList.add('tia-touch');
  window.setTimeout(() => el.classList.remove('tia-touch'), 2700);
}
/** Flash table rows (`tr.tia-flash`). */
function flashRows(ids: string[]) {
  ids.forEach((id) => {
    const tr = document.querySelector<HTMLElement>(`#page tr[data-id="${CSS.escape(id)}"]`);
    if (tr) { tr.classList.remove('tia-flash'); void tr.offsetWidth; tr.classList.add('tia-flash'); }
  });
}

/**
 * Ask Tia's brain — the prototype's conversation engine as a small store: intents, steps, streaming, confirm cards, Undo, voice.
 * Replies are the prototype's own sample copy. It reads and changes the app's data through `TiaEnv` (leads via the data layer's cache);
 * notes and follow-ups it adds live here until the data layer has them (gap, step 3).
 */
export class TiaController {
  env: TiaEnv;
  state: TiaState = { open: false, view: 'empty', messages: [], busy: null, error: false, voice: false, mic: false, recording: false, value: '', hint: '', speakingId: null, peek: null };
  readonly notes = new Map<string, TiaNote[]>();
  readonly voice: TiaVoice;
  private subs = new Set<() => void>();
  private timers: number[] = [];
  private undos = new Map<string, () => void>();
  private seq = 0;
  private lastList: string[] = [];
  /** The composer, so a voice or dictation start can focus / shake it. */
  composer: { focus: () => void; nudge: () => void; setLevels: (l: ArrayLike<number>) => void } | null = null;
  private hintT = 0;

  constructor(env: TiaEnv) {
    this.env = env;
    this.voice = new TiaVoice({
      glow: { on: (s) => this.env.glow.on(s), off: () => this.env.glow.off(), pulse: (v) => this.env.glow.pulse(v), tap: () => this.env.glow.tap(), untap: () => this.env.glow.untap() },
      notice: (m, quiet) => (quiet || !this.state.open ? this.env.toast(m) : this.showHint(m)),
      onMic: (on) => this.set({ mic: on }),
      onAwake: () => { if (this.state.busy) this.stop(); if (!this.state.open) this.open(); else if (this.state.view === 'history') this.set({ view: this.hasChat() ? 'chat' : 'empty' }); try { speechSynthesis.cancel(); } catch { /* no speech */ } },
      onTranscript: (t) => this.set({ value: t }),
      onCommand: (c) => this.run(c),
      isBusy: () => !!this.state.busy,
      onDictation: (t) => this.set({ value: t }),
      onBars: (l) => this.composer?.setLevels(l),
      onDictState: (r) => this.set({ recording: r }),
      nudge: () => this.composer?.nudge(),
      focus: () => this.composer?.focus(),
      getText: () => this.state.value,
    });
  }

  /* ---------- store ---------- */
  subscribe = (f: () => void) => { this.subs.add(f); return () => { this.subs.delete(f); }; };
  getState = () => this.state;
  private set(p: Partial<TiaState>) { this.state = { ...this.state, ...p }; this.subs.forEach((f) => f()); }
  private later(fn: () => void, ms: number) { const t = window.setTimeout(fn, ms); this.timers.push(t); return t; }
  private nid = (p: string) => `${p}${++this.seq}`;
  private hasChat = () => this.state.messages.length > 0;
  showHint(t: string) { window.clearTimeout(this.hintT); this.set({ hint: t }); this.hintT = window.setTimeout(() => this.set({ hint: '' }), 1800); }

  /* ---------- context (what the panel is looking at) ---------- */
  ctxLead = (): TiaLead | null => { const r = this.env.route(); return r.name === 'lead' && r.leadId ? this.leadById(r.leadId) ?? null : null; };
  selIds = (): string[] => (this.env.route().name === 'leads' ? this.env.selection() : []);
  leadById = (id: string) => this.env.getLeads().find((r) => String(r.id) === id);
  chips = () => chipsFor(this.selIds().length, !!this.ctxLead());
  context = () => { const l = this.ctxLead(), n = this.selIds().length; return l ? { label: `${l.name} · ${l.code}` } : n ? { label: `${n} selected lead${n > 1 ? 's' : ''}` } : undefined; };
  dropContext = () => { if (this.ctxLead()) this.env.navigate('/leads'); else this.env.setSelection([]); };

  /* ---------- data adapters ---------- */
  private active = () => this.env.getLeads().filter((r) => !r.archived);
  private owners = () => [...new Set(this.env.getLeads().map(ownerOf).filter(Boolean))];
  private notesOf = (l: TiaLead) => { let n = this.notes.get(String(l.id)); if (!n) { n = []; this.notes.set(String(l.id), n); } return n; };
  private nextFu = (l: TiaLead) => this.notesOf(l).filter((n) => n.fu && !n.fu.done).map((n) => n.fu!.date).sort()[0] ?? '';
  private newSince = () => this.active().filter((r) => createdOf(r) >= dayAdd(-1));
  private byStatus = (s: string) => this.active().filter((r) => stOf(r) === s).sort((a, b) => (createdOf(a) < createdOf(b) ? 1 : -1));
  /** Overdue follow-ups: the Follow-ups resource plus follow-ups Tia set that are past their date. */
  overdue = () => {
    const fromData = this.env.getFollowUps().filter((f) => f.fst === 'Overdue').map((f) => ({ id: f.id, name: f.name, assigned: f.assigned, d: parseD(f.fdate) })).filter((x) => x.d);
    const fromNotes = this.active().flatMap((r) => { const d = this.nextFu(r); return d && d < today() ? [{ id: String(r.id), name: r.name, assigned: ownerOf(r), d }] : []; });
    return [...fromData, ...fromNotes].sort((a, b) => (a.d < b.d ? -1 : 1));
  };
  overdueCount = () => this.overdue().length;

  /* ---------- panel ---------- */
  open() {
    if (this.state.open) { this.composer?.focus(); return; }
    this.set({ open: true, peek: null });
    this.draw();
  }
  close() {
    this.stop(true); this.voice.endCap(true); if (this.voice.dictating) this.voice.dictEnd(); this.set({ open: false });
    try { speechSynthesis.cancel(); } catch { /* no speech */ }
  }
  toggle() { this.state.open ? this.close() : this.open(); }
  /** Back to the greeting or the conversation after another screen. */
  private draw() { this.set({ view: this.hasChat() ? (this.state.view === 'empty' ? 'chat' : this.state.view) : this.state.view }); }
  newChat() { this.stop(true); this.set({ messages: [], view: 'empty' }); }
  openHistory() { this.set({ view: 'history' }); }
  back() {
    const v = this.state.view;
    this.set({ view: v === 'kb' ? 'history' : v === 'kbnew' ? 'kb' : this.hasChat() ? 'chat' : 'empty' });
  }
  openKnowledge() { this.set({ view: 'kb' }); }
  openKnowledgeForm() { this.set({ view: 'kbnew' }); }
  saveKnowledge() { this.env.toast('Knowledge base setup is not part of this prototype'); }
  toggleVoice() { const v = !this.state.voice; try { speechSynthesis.cancel(); } catch { /* no speech */ } this.set({ voice: v }); this.showHint(v ? 'Tia will read her replies aloud' : 'Tia\'s voice is off'); }
  toggleMic() { this.voice.setMic(!this.state.mic); }
  micDictate() { if (this.voice.dictating) this.voice.dictEnd(); else void this.voice.dictStart(); }
  setValue(v: string) { this.set({ value: v }); }
  attach() { this.env.toast('Attach PDF — not part of this flow'); }
  /** The status-bar peek, once a day. */
  showPeekOnce() {
    let shown = false;
    try { shown = localStorage.getItem('tiaPeek') === today(); } catch { /* storage blocked */ }
    if (shown || this.state.open) return;
    const n = this.overdueCount();
    if (n) this.set({ peek: n });
  }
  dismissPeek() { try { localStorage.setItem('tiaPeek', today()); } catch { /* storage blocked */ } this.set({ peek: null }); }

  /* ---------- the engine ---------- */
  private setBusy(phase: TiaPhase | null) {
    this.set({ busy: phase });
    if (!phase && this.voice.voiceTurn && this.voice.mode !== 'cap') {
      window.setTimeout(() => { if (!this.state.busy && this.voice.mode !== 'cap') { this.voice.voiceTurn = false; this.env.glow.off(); } }, 900);
    }
  }
  private upd(id: string, f: (m: TiaReplyMessage) => TiaReplyMessage) {
    this.set({ messages: this.state.messages.map((m) => (m.id === id && m.role === 'tia' ? f(m) : m)) });
  }
  private addPart(id: string, p: TiaPart) { this.upd(id, (m) => ({ ...m, parts: [...m.parts, p] })); }
  private replacePart(id: string, match: (p: TiaPart) => boolean, p: TiaPart) { this.upd(id, (m) => ({ ...m, parts: m.parts.map((x) => (match(x) ? p : x)) })); }
  private addUser(text: string) {
    const first = this.state.view !== 'chat';
    this.set({ view: 'chat', messages: [...(first ? [] : this.state.messages), { id: this.nid('u'), role: 'user', text }] });
  }
  private tiaMsg(): string {
    const id = this.nid('r');
    this.set({ messages: [...this.state.messages, { id, role: 'tia', status: 'live', statusText: 'Thinking…', steps: [], parts: [] }] });
    return id;
  }
  private speak(html: string) {
    if (!this.state.voice) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(html).replace(/<[^>]+>/g, ''));
      u.lang = 'en-US';
      const last = [...this.state.messages].reverse().find((m) => m.role === 'tia');
      if (last) this.set({ speakingId: last.id });
      u.onend = () => this.set({ speakingId: null });
      speechSynthesis.speak(u);
    } catch { /* no speech */ }
  }
  stop(silent = false) {
    this.timers.forEach(clearTimeout); this.timers = [];
    if (this.state.busy && !silent) {
      const last = [...this.state.messages].reverse().find((m) => m.role === 'tia');
      if (last) this.upd(last.id, (m) => ({ ...m, status: 'stopped', parts: [...m.parts, { t: 'text', html: 'Stopped.' }] }));
    }
    this.setBusy(null);
  }
  /** The send button while busy. */
  stopPressed() { this.stop(); }

  private respond(steps: string[], fn: (id: string) => void, phase: TiaPhase = 'searching') {
    this.setBusy('thinking');
    const id = this.tiaMsg();
    let i = 0;
    this.later(() => this.setBusy(phase), 500);
    const next = () => {
      if (i < steps.length) { const s = steps[i] + '…'; this.upd(id, (m) => ({ ...m, statusText: s })); i++; this.later(next, 650); }
      else { this.upd(id, (m) => ({ ...m, status: 'done', steps })); fn(id); }
    };
    this.later(next, 600);
  }
  private stream(id: string, html: string, cb?: () => void) {
    const words = html.split(/(\s+)/);
    const setHtml = (h: string, first = false) => {
      if (first) this.addPart(id, { t: 'text', html: h });
      else this.upd(id, (m) => { const parts = m.parts.slice(); const k = parts.map((p) => p.t).lastIndexOf('text'); if (k >= 0) parts[k] = { t: 'text', html: h }; return { ...m, parts }; });
    };
    if (reduced()) { setHtml(html, true); cb?.(); return; }
    setHtml('', true);
    let i = 0;
    this.setBusy('typing');
    const t = () => {
      i += 3;
      setHtml(words.slice(0, i).join(''));
      if (i < words.length) this.later(t, 40);
      else { setHtml(html); this.speak(html); cb?.(); }
    };
    t();
  }
  private finish(id: string, based?: (string | { label: string; action: TiaAction })[] | null, fu?: string[] | null) {
    tiaSound('done');
    if (based) this.addPart(id, { t: 'based', items: ['Based on:', ...based] });
    if (fu) this.addPart(id, { t: 'chips', items: fu });
    this.addPart(id, { t: 'tools' });
    this.setBusy(null);
  }
  private waitCard(id: string, kind: string, title: string, fields: TiaField[]) { this.addPart(id, { t: 'confirm', id: kind, title, fields, state: 'wait' }); this.setBusy(null); }

  /** A message from the composer (typed "Hey Tia …" behaves like the voice command, also the way to try it where the microphone is blocked). */
  submit(text: string) {
    if (this.state.busy) { this.stopPressed(); return; }
    const w = /^(?:hey|hi|ok|okay)[\s,.!:;-]*tia\b[\s,.!:;-]*/i.exec(text);
    if (w) {
      const cmd = text.slice(w[0].length).trim();
      this.voice.voiceTurn = true;
      this.env.glow.on(cmd ? 'reply' : 'listen');
      if (cmd) { this.run(cmd); window.setTimeout(() => { if (!this.state.busy && this.voice.mode !== 'cap') { this.voice.voiceTurn = false; this.env.glow.off(); } }, 1500); }
      else { this.showHint('Listening…'); window.setTimeout(() => { this.voice.voiceTurn = false; this.env.glow.off(); }, 2200); }
      return;
    }
    this.run(text);
  }

  run(text: string) {
    if (this.state.busy) return;
    if (!this.state.open) this.open();
    this.addUser(text);
    const sel = this.selIds().length, l = this.ctxLead();
    const r = routeIntent(text, { lead: !!l, selected: sel, hasLeadNamed: (n) => this.active().some((x) => x.name.toLowerCase() === n) });
    switch (r.intent) {
      case 'error': return this.iError();
      case 'selSummary': return this.iSelSummary();
      case 'assign': return this.iAssign();
      case 'leadSummary': return this.iLeadSummary(l as TiaLead);
      case 'draft': return this.iDraft(l as TiaLead, r.draftMode ?? '');
      case 'note': return this.iNote(l as TiaLead);
      case 'setFu': return this.iSetFu(l as TiaLead);
      case 'summary': return this.iSummary();
      case 'overdue': return this.iOverdue();
      case 'listQualified': return this.iList('Qualified');
      case 'listContacted': return this.iList('Contacted');
      case 'addLead': return this.iAddLead();
      case 'mine': return this.iMine();
      case 'exportX': return this.iExport();
      case 'assignFiltered': return this.iAssignFiltered();
      case 'openLead': return this.iOpenLead(this.active().find((x) => x.name.toLowerCase() === r.openName) as TiaLead);
      case 'taskOrInvoice': return this.iSay('I can do that in the full product. In this prototype, try a lead flow:', ['Add Lead', 'Show qualified leads']);
      default: return this.iSay('I can help with your leads, follow-ups, notes and tasks. Here are a few things to try:', ['Summary for today', 'Show qualified leads', 'Add Lead']);
    }
  }

  /* ---------- page actions (stat tiles, links, rows) ---------- */
  act(a: TiaAction) {
    if (a.kind === 'open') this.env.navigate('/lead/' + a.id);
    else if (a.kind === 'run') this.run(a.text);
    else if (a.kind === 'go') { this.env.navigate('/' + a.to); window.setTimeout(() => touch(this.env.tableCard() ?? this.env.pageCard()), 700); }
    else if (a.kind === 'filter') {
      this.env.setStatusFilter(a.status); this.env.setSelection([]);
      this.goLeads(() => { touch(this.env.tableCard()); flashRows([...document.querySelectorAll<HTMLElement>('#page tbody tr[data-id]')].slice(0, 5).map((tr) => tr.dataset.id ?? '')); });
    }
  }
  private goLeads(cb: () => void) {
    const here = this.env.route().name === 'leads';
    if (!here) this.env.navigate('/leads');
    window.setTimeout(cb, here ? 60 : 700);
  }
  toggleSteps(id: string) { this.upd(id, (m) => ({ ...m, stepsOpen: !m.stepsOpen })); }

  /* ---------- intents ---------- */
  private row = (r: TiaLead) => ({ openId: String(r.id), cells: [{ kind: 'nm' as const, text: r.name }, { kind: 'pill' as const, text: stOf(r) }, { text: ownerOf(r) || 'Unassigned' }] });
  private iSay(h: string, fu: string[]) { this.respond(['Reading your message'], (id) => this.stream(id, h, () => this.finish(id, null, fu)), 'asking'); }
  private iOpenLead(x: TiaLead) {
    this.respond(['Finding the lead'], (id) => {
      this.env.navigate('/lead/' + x.id);
      const d = this.nextFu(x);
      this.stream(id, `Opened <b>${esc(x.name)}</b> for you${d && d < today() ? ` — the follow-up is ${daysLate(d)} day${daysLate(d) > 1 ? 's' : ''} late` : ''}.`, () => { window.setTimeout(() => touch(this.env.pageCard()), 300); this.finish(id, null, ['Draft a follow-up', 'Set a follow-up date']); });
    });
  }
  private iSummary() {
    this.respond(['Checking your notes', 'Looking through your leads', 'Looking through your follow-ups'], (id) => {
      const nw = this.newSince(), od = this.overdue(), qn = this.byStatus('Qualified').length, cn = this.byStatus('Contacted').length, nq = nw.filter((r) => stOf(r) === 'Qualified').length;
      this.stream(id, `Here's your day. <b>${od.length} follow-up${od.length === 1 ? ' is' : 's are'} overdue</b> and ${nw.length} new lead${nw.length === 1 ? '' : 's'} came in since yesterday${nw.length ? ` — ${nq} of them ${nq === 1 ? 'is' : 'are'} already Qualified` : ''}.`, () => {
        this.addPart(id, { t: 'stats', items: [
          { value: nw.length, label: 'New leads since yesterday', action: { kind: 'go', to: 'leads' } },
          { value: qn, label: 'Qualified leads', action: { kind: 'filter', status: 'Qualified' } },
          { value: od.length, label: 'Overdue follow-ups', warn: true, action: { kind: 'run', text: 'Overdue follow-ups' } },
          { value: cn, label: 'Contacted leads', action: { kind: 'filter', status: 'Contacted' } }] });
        this.finish(id, [{ label: `Leads created since ${fmtD(dayAdd(-1))}`, action: { kind: 'go', to: 'leads' } }, '·', { label: `Follow-ups due before ${fmtD(today())}`, action: { kind: 'go', to: 'leads/follow-ups' } }], ['Overdue follow-ups', 'Show qualified leads', 'Add Lead']);
      });
    });
  }
  private iList(s: string) {
    this.respond(['Looking through your leads', 'Checking the answer'], (id) => {
      const r = this.byStatus(s);
      this.lastList = r.slice(0, 5).map((x) => String(x.id));
      this.stream(id, `You have <b>${r.length} ${esc(s)} leads</b>. Here are the newest 5.`, () => {
        this.addPart(id, { t: 'mini', title: 'Leads', small: `5 of ${r.length}`, head: ['Lead', 'Status', 'Assigned to'], rows: r.slice(0, 5).map(this.row), footer: { label: 'Open in Leads with this filter →', action: { kind: 'filter', status: s } } });
        this.finish(id, [{ label: `Leads · Status = ${s}`, action: { kind: 'filter', status: s } }, '· newest first · archived not included'], ['Only mine', 'Export to Excel', 'Assign them']);
      });
    });
  }
  private iOverdue() {
    this.respond(['Looking through your follow-ups'], (id) => {
      const r = this.overdue();
      if (!r.length) { this.stream(id, 'Nothing is overdue — every follow-up is on time.', () => this.finish(id, null, ['Summary for today'])); return; }
      const o = r[0];
      this.stream(id, `<b>${r.length} follow-up${r.length > 1 ? 's' : ''}</b> ${r.length > 1 ? 'are' : 'is'} past ${r.length > 1 ? 'their' : 'its'} date. ${esc(o.name.split(' ')[0])} is the oldest — ${daysLate(o.d)} day${daysLate(o.d) > 1 ? 's' : ''}.`, () => {
        this.addPart(id, { t: 'mini', title: 'Overdue follow-ups', small: r.length > 5 ? `5 of ${r.length}` : String(r.length), head: ['Lead', 'Due', 'Assigned to'], rows: r.slice(0, 5).map((x) => ({ openId: x.id, cells: [{ kind: 'nm' as const, text: x.name }, { kind: 'due' as const, text: fmtD(x.d) }, { text: x.assigned || 'Unassigned' }] })), footer: { label: 'Open Follow-ups →', action: { kind: 'go', to: 'leads/follow-ups' } } });
        this.finish(id, [{ label: 'Follow-ups', action: { kind: 'go', to: 'leads/follow-ups' } }, `· due before ${fmtD(today())} · not resolved`], ['Open ' + o.name, 'Show qualified leads']);
      });
    });
  }
  private iMine() {
    this.respond(['Filtering by owner'], (id) => {
      const r = this.byStatus('Qualified'), mine = r.filter((x) => ownerOf(x) === this.env.me);
      const by = this.owners().map((o) => [o, r.filter((x) => ownerOf(x) === o).length] as const).filter((x) => x[1]).sort((a, b) => b[1] - a[1]);
      this.stream(id, mine.length ? `${mine.length} of them are yours.` : `None of the Qualified leads are assigned to you — most are with ${by.slice(0, 2).map((x) => `${esc(x[0])} (${x[1]})`).join(' and ')}.`, () => this.finish(id, [`Leads · Status = Qualified · Assigned to = ${this.env.me}`], ['Assign them', 'Show qualified leads']));
    });
  }
  private iExport() {
    this.respond(['Preparing the export'], (id) => this.stream(id, 'I\'ll export the Qualified leads. Change anything before you confirm.', () => this.waitCard(id, 'export', 'Export leads to Excel', [
      { type: 'select', name: 's', label: 'Status', value: 'Qualified', options: ['Qualified', 'Contacted', 'All statuses'] },
      { type: 'select', name: 'a', label: 'Include archived', value: 'No', options: ['No', 'Yes'] }])), 'asking');
  }
  private iAddLead() {
    this.respond(['Reading your message'], (id) => this.stream(id, 'Sure — fill what you know. I\'ll check for duplicates before anything is saved.', () => {
      const P = this.env.programs();
      this.addPart(id, { t: 'leadForm', id: 'lead', fields: [
        { type: 'text', name: 'n', label: 'Full name', value: '', required: true, maxLength: 80 }, { type: 'email', name: 'e', label: 'Email', value: '', required: true, maxLength: 80 },
        { type: 'text', name: 'p', label: 'Phone Number', value: '', placeholder: '+20 10 0000 0000' }, { type: 'select', name: 'g', label: 'Programs', value: P[0] ?? '', options: P, field: 'Programs' }] });
      this.setBusy(null);
    }), 'asking');
  }
  /** Continue on the "New lead" form: check the fields, look for a duplicate, then ask for the OK. */
  leadForm(_id: string, v: TiaValues) {
    const n = (v.n ?? '').trim(), e = (v.e ?? '').trim().toLowerCase(), p = (v.p ?? '').trim();
    const errors: Record<string, string> = {};
    if (!n) errors.n = 'Enter the full name';
    const ev = emailError(e);
    if (ev) errors.e = ev;
    const formMsg = [...this.state.messages].reverse().find((m): m is TiaReplyMessage => m.role === 'tia' && m.parts.some((x) => x.t === 'leadForm'));
    if (!formMsg) return;
    if (Object.keys(errors).length) { this.replacePart(formMsg.id, (x) => x.t === 'leadForm', { ...(formMsg.parts.find((x) => x.t === 'leadForm') as Extract<TiaPart, { t: 'leadForm' }>), errors }); return; }
    this.replacePart(formMsg.id, (x) => x.t === 'leadForm', { t: 'muted', tag: 'Sent', text: `${n} · ${e}` });
    const g = v.g ?? '';
    const digits = digitsEnd(p);
    const dup = this.env.getLeads().find((l) => l.email === e || (digits && digitsEnd(phoneOf(l)) === digits));
    this.respond(['Checking for duplicates'], (id) => this.stream(id, dup ? `Heads up — <b>${esc(dup.name)} (${esc(dup.code)})</b> already has this ${dup.email === e ? 'email' : 'phone number'}. Create anyway?` : 'No duplicates found. Please review — nothing changes until you confirm.', () => {
      if (dup) this.addPart(id, { t: 'mini', title: 'Possible duplicate', small: '1', head: ['Lead', 'Status', 'Assigned to'], rows: [this.row(dup)] });
      this.waitCard(id, 'lead', `Create lead — ${n}`, [
        { type: 'text', name: 'n', label: 'Full name', value: n, required: true, maxLength: 80 }, { type: 'email', name: 'e', label: 'Email', value: e, required: true, maxLength: 80 },
        { type: 'text', name: 'p', label: 'Phone Number', value: p }, { type: 'select', name: 'g', label: 'Programs', value: g, options: this.env.programs(), field: 'Programs' }]);
    }), 'asking');
  }
  private iError() {
    this.setBusy('thinking');
    const id = this.tiaMsg();
    this.later(() => {
      this.setBusy(null);
      this.set({ error: true });
      this.upd(id, (m) => ({ ...m, status: 'error', parts: [{ t: 'error', text: 'I couldn\'t reach your leads right now. Nothing was changed.', retry: 'Summary for today' }] }));
      this.later(() => this.set({ error: false }), 3000);
    }, 1400);
  }
  private iLeadSummary(l: TiaLead) {
    this.respond(['Reading the lead', 'Checking notes and follow-ups', 'Checking programs'], (id) => {
      const s = stOf(l), fu = this.nextFu(l), n = this.notesOf(l).length;
      const gaps = [!fu && 'No follow-up date', !l.rank && 'No rank', !l.f?.age && 'No birth date', !l.f?.eng && 'No English level'].filter(Boolean) as string[];
      this.stream(id, `<b>${esc(l.name)}</b> is ${s ? `<b>${esc(s)}</b>` : 'without a status'}${progOf(l) ? `, interested in <b>${esc(progOf(l))}</b>` : ''}, ${ownerOf(l) ? `assigned to ${esc(ownerOf(l))}` : 'not assigned yet'}.${gaps.length ? ' The gaps to act on are below.' : ''}`, () => {
        this.addPart(id, { t: 'record', title: 'Lead', small: l.code, rows: [['Email', l.email], ['Phone Number', phoneOf(l) || '—'], ['Status', s || '—'], ['Next follow-up', fu ? fmtD(fu) : '—'], ['Assigned to', ownerOf(l) || 'Unassigned'], ['Created', fmtD(createdOf(l))]], gaps });
        this.finish(id, [`${l.name} · lead record, notes (${n}), follow-ups`], ['Set a follow-up date', 'Draft a follow-up', 'Add a note']);
      });
    });
  }
  private iDraft(l: TiaLead, mode: '' | 'formal' | 'short') {
    const f = l.name.split(' ')[0], p = (l.prog ?? [])[0] ?? 'our programs';
    const txt = mode === 'short' ? `Hi ${f}, thanks for your time today! Shall I send the ${p} application link? — Saeed`
      : mode === 'formal' ? `Dear ${f},\n\nThank you for speaking with us today about ${p}. As a next step, we would be glad to send you the application link or arrange a short call this week, whichever you prefer.\n\nKind regards,\nSaeed Gamal`
      : `Hi ${f},\n\nGreat speaking with you today! Applications for ${p} are open now, so this is a good moment to start. Would you like me to send the application link, or shall we do a quick call this week to walk through it together?\n\nBest regards,\nSaeed Gamal`;
    this.respond(['Reading the lead', 'Checking notes'], (id) => this.stream(id, `Here's a draft for ${esc(f)}.`, () => {
      this.addPart(id, { t: 'draft', title: 'Follow-up message', small: 'WhatsApp / Email', text: txt });
      this.finish(id, null, ['Make it shorter', 'Make it more formal', 'Set a follow-up date']);
    }));
  }
  private iNote(l: TiaLead) {
    this.respond(['Reading the lead'], (id) => this.stream(id, `I'll add this note to ${esc(l.name)}. Edit it if you like.`, () => this.waitCard(id, 'note', `Add note — ${l.name}`, [{ type: 'textarea', name: 't', label: 'Note', value: `Reviewed today (${fmtD(today())}).`, maxLength: 500 }])), 'asking');
  }
  private iSetFu(l: TiaLead) {
    const busyDays = new Set(this.active().flatMap((r) => this.notesOf(r).filter((n) => n.fu && !n.fu.done && ownerOf(r) === ownerOf(l)).map((n) => n.fu!.date)));
    let d = dayAdd(2);
    for (let i = 2; i < 9 && busyDays.has(d); i++) d = dayAdd(i + 1);
    this.respond(['Checking follow-ups that day'], (id) => this.stream(id, `${esc(fmtD(d))} works — no other follow-ups that day.`, () => this.waitCard(id, 'fu', `Set follow-up — ${l.name}`, [
      { type: 'date', name: 'd', label: 'Follow-up date', value: d, min: today() }, { type: 'select', name: 'c', label: 'Channel', value: 'WhatsApp', options: ['WhatsApp', 'Call', 'Email'] }])), 'asking');
  }
  private iSelSummary() {
    const r = this.selIds().map(this.leadById.bind(this)).filter(Boolean) as TiaLead[];
    this.respond(['Reading the selected leads'], (id) => {
      const cnt: Record<string, number> = {};
      r.forEach((x) => { const p = (x.prog ?? [])[0]; if (p) cnt[p] = (cnt[p] || 0) + 1; });
      const top = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
      this.stream(id, `Of these <b>${r.length}</b>: ${r.filter((x) => stOf(x) === 'Qualified').length} Qualified, ${r.filter((x) => !this.nextFu(x)).length} without a follow-up date, ${r.filter((x) => !ownerOf(x)).length} unassigned.${top ? ` Most are interested in <b>${esc(top[0])}</b>.` : ''}`, () => this.finish(id, [`${r.length} selected lead${r.length > 1 ? 's' : ''}`], ['Assign them']));
    });
  }
  private iAssign() {
    const r = this.selIds().map(this.leadById.bind(this)).filter(Boolean) as TiaLead[];
    this.respond(['Checking team load'], (id) => {
      const load = this.owners().map((o) => [o, this.active().filter((x) => ownerOf(x) === o).length] as const).sort((a, b) => a[1] - b[1]);
      const pick = load[0]?.[0] ?? '';
      this.stream(id, `${esc(pick.split(' ')[0])} has the lightest load (${load[0]?.[1] ?? 0} active leads), so I'd assign them to ${esc(pick.split(' ')[0])}.`, () => this.waitCard(id, 'assign', `Assign ${r.length} lead${r.length > 1 ? 's' : ''}`, [
        { type: 'select', name: 'o', label: 'Assigned to', value: pick, options: this.owners(), field: 'Assigned to' },
        { type: 'note', text: `${r.slice(0, 6).map((x) => x.name).join(', ')}${r.length > 6 ? ` and ${r.length - 6} more` : ''}` }]));
    }, 'asking');
  }
  private iAssignFiltered() {
    const ids = this.lastList.length ? this.lastList : this.byStatus('Qualified').slice(0, 5).map((x) => String(x.id));
    this.env.setSelection(ids);
    if (this.env.route().name !== 'leads') { this.env.navigate('/leads'); this.later(() => this.iAssign(), 700); } else this.iAssign();
  }

  /* ---------- confirm cards ---------- */
  private confirmOwner = (kind: string) => [...this.state.messages].reverse().find((m): m is TiaReplyMessage => m.role === 'tia' && m.parts.some((p) => p.t === 'confirm' && p.id === kind));
  cancel(kind: string) {
    const m = this.confirmOwner(kind);
    if (!m) return;
    const c = m.parts.find((p) => p.t === 'confirm') as Extract<TiaPart, { t: 'confirm' }>;
    this.replacePart(m.id, (p) => p.t === 'confirm', { t: 'muted', tag: 'Cancelled', text: `${c.title}: nothing was changed.` });
  }
  private done(msgId: string, html: string, undo: (() => void) | null, openId?: string) {
    this.replacePart(msgId, (p) => p.t === 'confirm', { t: 'done', html, undo: !!undo, openId });
    if (undo) this.undos.set(msgId, undo);
    window.setTimeout(() => { const ring = [...document.querySelectorAll<HTMLElement>('#tia .tx-mt')].pop()?.querySelector<HTMLElement>('.tx-ring'); if (ring?.parentElement) { ring.parentElement.style.position = 'relative'; tiaSparks(ring.parentElement, 8, true); } }, 0);
    tiaSound('done');
  }
  private doing(msgId: string, fn: () => void) {
    this.replacePart(msgId, (p) => p.t === 'confirm', { ...(this.state.messages.find((m) => m.id === msgId) as TiaReplyMessage).parts.find((p) => p.t === 'confirm') as Extract<TiaPart, { t: 'confirm' }>, state: 'saving' });
    this.setBusy('doing');
    this.later(() => { this.setBusy(null); fn(); }, 900);
  }
  confirm(kind: string, v: TiaValues) {
    const m = this.confirmOwner(kind);
    if (!m) return;
    const c = m.parts.find((p) => p.t === 'confirm') as Extract<TiaPart, { t: 'confirm' }>;
    const l = this.ctxLead();
    if (kind === 'lead') {
      if (!(v.n ?? '').trim() || emailError((v.e ?? '').trim())) { this.env.toast('Enter a full name and a valid email'); return; }
      this.doing(m.id, () => {
        const list = this.env.getLeads();
        const code = '#98' + (47253 + list.length * 37);
        const nl = { id: 'LT' + Date.now().toString(36), name: v.n.trim(), code, email: v.e.trim().toLowerCase(), assigned: '', status: '', rank: '', dup: false, archived: false, prog: [v.g], labels: [], progs: [], src: '', created: today(), upd: '0', ln: 0, mn: 0, ref: '', si: null, lnLatest: null,
          f: { eng: '', uni: '', age: '', phone: v.p ? parsePhone(v.p) : null, wa: null, screen: '', gender: '', partner: '' } } as unknown as TiaLead;
        this.env.updateLeads((a) => [nl, ...a]);
        this.env.setStatusFilter(null);
        this.goLeads(() => { touch(this.env.tableCard()); flashRows([String(nl.id)]); });
        this.done(m.id, `Lead created · ${esc(code)}`, () => this.env.updateLeads((a) => a.filter((x) => x !== nl)), String(nl.id));
      });
    } else if (kind === 'note' && l) {
      const t = (v.t ?? '').trim();
      if (!t) { this.env.toast('Write the note first'); return; }
      this.doing(m.id, () => {
        const n: TiaNote = { t, by: this.env.me, on: today(), at: fmtD(today()) };
        this.notesOf(l).unshift(n);
        touch(this.env.pageCard());
        this.done(m.id, 'Note added', () => { const a = this.notesOf(l), k = a.indexOf(n); if (k > -1) a.splice(k, 1); });
      });
    } else if (kind === 'fu' && l) {
      const d = v.d ?? '', ch = v.c ?? '';
      if (!d || d < today()) { this.env.toast('Pick today or a later date'); return; }
      this.doing(m.id, () => {
        const n: TiaNote = { t: `Follow up by ${ch}.`, by: this.env.me, on: today(), at: fmtD(today()), fu: { date: d, ch, done: false } };
        this.notesOf(l).unshift(n);
        touch(this.env.pageCard());
        this.done(m.id, `Follow-up set for ${esc(fmtD(d))} · ${esc(ch)}`, () => { const a = this.notesOf(l), k = a.indexOf(n); if (k > -1) a.splice(k, 1); });
      });
    } else if (kind === 'assign') {
      const o = v.o ?? '', ids = this.env.selection();
      this.doing(m.id, () => {
        const old = new Map(this.env.getLeads().filter((r) => ids.includes(String(r.id))).map((r) => [String(r.id), r.assigned] as const));
        this.env.updateLeads((a) => a.map((r) => (ids.includes(String(r.id)) ? { ...r, assigned: o } : r)));
        this.env.setSelection([]);
        this.goLeads(() => { touch(this.env.tableCard()); flashRows(ids); });
        this.done(m.id, `${ids.length} lead${ids.length > 1 ? 's' : ''} assigned to ${esc(o)}`, () => this.env.updateLeads((a) => a.map((r) => (old.has(String(r.id)) ? { ...r, assigned: old.get(String(r.id)) as string } : r))));
      });
    } else if (kind === 'export') {
      const s = v.s ?? '';
      this.doing(m.id, () => this.done(m.id, `Export ready · ${esc(s.replace(/ /g, '_'))}_leads.xlsx (sample)`, null));
    }
    void c;
  }
  undo(msgId: string) {
    const fn = this.undos.get(msgId);
    if (!fn) return;
    fn(); this.undos.delete(msgId);
    this.replacePart(msgId, (p) => p.t === 'done', { t: 'muted', tag: 'Undone', text: 'Change reverted.' });
  }
}
