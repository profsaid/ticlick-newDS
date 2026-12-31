import { addNote, sampleNotes } from '@crm/shared/table/notes';
import { addLeadAppt } from '@crm/shared/profile/leadAppts';
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { flushSync } from 'react-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  AskTiaPanel, TiaAskSheet, TiaComposer, TiaContextChip, TiaEmptyState, TiaFileCard, TiaGlow, TiaHeader, TiaHeyTip, TiaHistoryView, TiaKnowledgeBase, TiaKnowledgeBaseDetail, TiaNewKnowledgeBase,
  TiaPeek, TiaSelectionPill, TiaSettingsView, TiaUiContext, loadTiaKit, releaseTiaEngine, setTiaEngineState, setTiaLookAt, setTiaTalking, useTiaHint, TIA_DEFAULT_WIDTH,
  type TiaComposerHandle, type TiaErrors, type TiaField, type TiaGlowHandle, type TiaKb, type TiaUi, type TiaValues,
} from '@/components/organisms/AskTia';
import { ShellSlotsProvider, type ShellSlots } from '@/components/organisms/AppShell';
import { Toast } from '@/components/molecules/Toast';
import { resourceKey, useApi, useResource, type ResourceKey } from '@crm/data';
import { programOfPax, setCeProgram, useProgram } from '@crm/shared/program/useProgram';
import { getSfxOn, setSfxOn, subscribeSfx } from '@crm/shared/sfx/sfx';
import { setLeadsTable, useLeadsTableState } from '@crm/shared/tia/leadsTable';
import { wantTab } from '@crm/shared/tia/pageTab';
import {
  OWNERS, activeLeads, leadsPageDrawn, byStatus, dayAdd, daysLate, fmtDate, newSince, nextFollowUp, overdueList, ownerOf, parsePhone, phoneOf, plainOf, richTokens, today, EMAIL_RE, emailError,
  isoFromText, type FollowRow, type LeadRow, type Rich,
} from './data';
import { bindPlacements, createPlacement, openAfterSave, placements } from '@crm/shared/placements/store';
import { CK, FL, checkFlow, flowCard, flowFields, money, type FlowCtx, type FlowKind, type FlowValues } from './flows';
import { invoiceRow, participantRow, programSlug, reminderRow, taskRow, type Fix, type NewRow } from './records';
import { sfx } from './sfx';
import { TiaMessageView, type MessageActions } from './TiaMessages';
import type { Action, Block, BasedPart, ConfirmKind, ConfirmNote, ListRowData, Msg, Phase, ResultData, TiaMsg, View } from './types';
import { XT, dlFile, dlTable, xlsxBlob } from './xlsx';

/* ------------------------------------------------------------------ small helpers */
function useRS<T>(init: T) {
  const [v, setV] = useState(init);
  const r = useRef(init);
  const set = useCallback((n: T) => { r.current = n; setV(n); }, []);
  return [v, set, r] as const;
}
let uidN = 0;
const uid = (p: string) => `${p}${(uidN += 1)}`;
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ENG: Record<Phase, 'thinking' | 'typing' | 'doing'> = { thinking: 'thinking', searching: 'thinking', asking: 'thinking', typing: 'typing', doing: 'doing' };
const CHATS = [{ t: 'Give me a summary for today.', d: 'Today' }, { t: 'Which leads are Qualified?', d: 'Today' }, { t: 'Help me add a new lead.', d: '25 Nov' }];
const SHEET_VIEWS: View[] = ['history', 'settings', 'kb', 'kbd', 'kbnew'];
const AR = /[؀-ۿ]/;
const slugOf = programSlug;
interface QFile { id: number; f: File; p: number; st: 'up' | 'ok' | 'bad' | 'fail'; err?: string; nofail?: boolean }
/** The team a task can go to: the people the Tasks table already shows (prototype `NPS`); the lead owners until it is loaded. */
const staffOf = (tasks: unknown) => { const f = tasks as Fix | undefined; const i = f?.cols.findIndex((c) => c.label === 'Created by') ?? -1; const n = i < 0 ? [] : [...new Set((f?.rows ?? []).map((r) => String(r.cells[i]?.name ?? '')).filter(Boolean))].slice(0, 4); return n.length ? n : OWNERS; };
/* the prototype's sample hosts and products, used until the tables are loaded */
const HOSTS = ['Cedar Point', 'Six Flags', 'Hyatt Resort', 'Camp Pinewood'];
const PRODS: [string, number][] = [['Summer Work & Travel 2027', 2750], ['Camp Counselor 2027', 1450], ['Canada Visa Application', 120], ['United Kingdom Visiting Visa', 60], ['Internship Asia', 2250]];

/** The person Tia is talking about on a lead profile: a lead, or the follow-up row's person. Fields a source does not have are `undefined`. */
interface Person { id: string; name: string; code: string; email: string; phone: string; status: string; assigned: string; created: string; prog: string[]; rank: string; age?: string; eng?: string; nfu?: string; fromLead: boolean }

const touch = (el: Element | null | undefined) => { if (!el) return; el.classList.remove('tia-touch'); void (el as HTMLElement).offsetWidth; el.classList.add('tia-touch'); window.setTimeout(() => el.classList.remove('tia-touch'), 2700); };
const flashRows = (ids: string[]) => ids.forEach((id) => { const tr = document.querySelector(`#page tr[data-id="${CSS.escape(id)}"]`); if (tr) { tr.classList.remove('tia-flash'); void (tr as HTMLElement).offsetWidth; tr.classList.add('tia-flash'); } });
const tableCard = () => document.querySelector('#page .tbl')?.closest('.card') ?? document.querySelector('#page .tbl');
const pageCard = () => document.querySelector('#page .card') ?? document.querySelector('#page > div');

interface SR { lang: string; continuous: boolean; interimResults: boolean; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null; start(): void; stop(): void; abort(): void }
type SRCtor = new () => SR;
const getSR = (): SRCtor | undefined => (window as unknown as { SpeechRecognition?: SRCtor; webkitSpeechRecognition?: SRCtor }).SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: SRCtor }).webkitSpeechRecognition;
/** "Hey Tia" — fuzzy, so the ways a recogniser mishears it still wake her. */
const WAKE = /(?:^|\b)(?:hey|hay|hi|hello|okay|ok|he)[\s,.!:;-]*(?:tia|tea|tiya|tiyah|thia|thea|tya|teah|tiah|tier|tear|teya|t[\s.]*i[\s.]*a)\b[\s,.!:;-]*/i;

const TiaContext = createContext<{ open: boolean; openTia: () => void; closeTia: () => void; run: (t: string) => void } | null>(null);
/** Open / close Ask Tia or send it a command from anywhere in the app. */
export const useTia = () => { const c = useContext(TiaContext); if (!c) throw new Error('useTia() needs <TiaProvider>.'); return c; };

const LEAD_FIELDS = (programs: string[]): TiaField[] => [
  { key: 'n', label: 'Full name', required: true, maxLength: 80, value: '' },
  { key: 'e', label: 'Email', required: true, kind: 'email', maxLength: 80, value: '' },
  { key: 'p', label: 'Phone Number', placeholder: '+20 10 0000 0000', value: '' },
  { key: 'g', label: 'Programs', kind: 'select', options: programs, value: programs[0] ?? '', menuField: 'Programs' },
];
const newKb = (name: string, desc: string, active: boolean): TiaKb => ({ id: uid('kb'), name, desc, active, files: [], texts: [], faqs: [], urls: [], tab: 'files' });

/**
 * Ask Tia: the docked AI assistant (prototype v1.10 + Knowledge Base). Mounted once inside the router. It owns the conversation, reads leads and follow-ups through the data layer,
 * writes through the query cache (Undo restores the old rows), and plugs its column and the status-bar button into the shell through `ShellSlotsProvider`.
 * Program Finder (`sa/finder`) keeps its own Tia: on that route the button opens it (`finder-tia` event) and Ctrl+J does nothing. Its inner screens (`sa/finder/compare` …) use this one.
 */
export function TiaProvider({ children, userName }: { children: ReactNode; userName: string }) {
  const navigate = useNavigate();
  const route = useLocation().pathname.replace(/^\/+/, '');
  const qc = useQueryClient();
  const api = useApi();
  const [open, setOpen, openR] = useRS(false);
  const leadsQ = useResource('leads');
  const fuQ = useResource('sample__followups');
  const progQ = useResource('sample__programs');
  const saQ = useResource('sa_programs');
  const hostQ = useResource('host-companies', { enabled: open });
  const prodQ = useResource('accounting__products', { enabled: open });
  const taskQ = useResource('tasks', { enabled: open });
  const profQ = useResource('lead-profiles' as ResourceKey, { enabled: open });
  /* v1.10 submission context (prototype `subRow`): on a participant's full profile Tia reads that record's application */
  const { program: ceCur, programs: cePrograms } = useProgram('ce');
  const subId = /^profile\/([^/?]+)/.exec(route)?.[1];
  const ceProg = subId ? programOfPax(subId, cePrograms, ceCur) : ceCur;
  const subQ = useResource(`ce-profiles__${slugOf(ceProg)}` as ResourceKey, { enabled: !!subId });
  type SubRec = { h: { name: string; email: string; phone: string; program: string; code: string }; c: { application?: { id: string; percent: number; status: string } } };
  const subRec = subId ? (subQ.data as unknown as { rows?: Record<string, SubRec> } | undefined)?.rows?.[subId] : undefined;
  const sub = subRec && subId ? { id: subId, ...subRec.h, app: subRec.c.application } : null;
  const table = useLeadsTableState();
  const leads = useMemo(() => (leadsQ.data ?? []) as unknown as LeadRow[], [leadsQ.data]);
  const fu = useMemo(() => (fuQ.data ?? []) as unknown as FollowRow[], [fuQ.data]);
  const progs = useMemo(() => {
    const ex = ((progQ.data ?? []) as unknown as { name: string }[]).map((p) => p.name);
    const sa = ((saQ.data as unknown as { rows?: { cells: { a?: string }[] }[] } | undefined)?.rows ?? []).map((r) => r.cells[0]?.a ?? '').filter(Boolean);
    return [...ex, ...sa];
  }, [progQ.data, saQ.data]);
  const fixRows = (d: unknown) => ((d as Fix | undefined)?.rows ?? []);
  const hosts = useMemo(() => fixRows(hostQ.data).map((r) => (r.cells[0]?.name as string) ?? '').filter(Boolean), [hostQ.data]);
  const products = useMemo<[string, number][]>(() => fixRows(prodQ.data).map((r): [string, number] => [(r.cells[0]?.a as string) ?? '', parseFloat(String(r.cells[4]?.t ?? '0'))]).filter((p) => p[0]), [prodQ.data]);
  const noteCount = (id: string) => ((profQ.data as unknown as { rows?: Record<string, { c?: { notes?: { notes?: { t: string; by: string; at: string }[] } } }> } | undefined)?.rows?.[id]?.c?.notes?.notes ?? []);

  const finder = route === 'sa/finder';
  const onLeads = route === 'leads';
  if (onLeads) leadsPageDrawn();
  const selection = onLeads ? table.selection.map(String) : [];
  const exPrograms = ((progQ.data ?? []) as unknown as { name: string }[]).map((p) => p.name);
  const D = useRef({ exPrograms, leads, fu, progs, route, selection, me: userName, finder, hosts, products, tasks: taskQ.data, noteCount, sub });
  D.current = { exPrograms, leads, fu, progs, route, selection, me: userName, finder, hosts, products, tasks: taskQ.data, noteCount, sub };

  const person = useMemo<Person | null>(() => {
    const m = /^lead(?:\/(.+))?$/.exec(route);
    if (!m) return null;
    const id = m[1] ?? 'L0';
    const l = leads.find((r) => r.id === id) ?? (m[1] ? undefined : leads[0]);
    if (l) return { id: l.id, name: l.name, code: l.code, email: l.email, phone: phoneOf(l), status: l.status, assigned: l.assigned, created: l.created, prog: l.prog ?? [], rank: l.rank, age: l.f?.age ?? '', eng: l.f?.eng ?? '', nfu: l.nfu, fromLead: true };
    const f = fu.find((r) => r.id === id);
    if (f) return { id: f.id, name: f.name, code: f.code, email: f.email, phone: f.phone, status: f.lstatus, assigned: f.assigned, created: isoFromText(f.created), prog: [f.program], rank: f.rank, nfu: f.fst === 'Resolved' ? '' : isoFromText(f.fdate), fromLead: false };
    const first = leads[0];
    return first ? { id: first.id, name: first.name, code: first.code, email: first.email, phone: phoneOf(first), status: first.status, assigned: first.assigned, created: first.created, prog: first.prog ?? [], rank: first.rank, age: first.f?.age ?? '', eng: first.f?.eng ?? '', nfu: first.nfu, fromLead: true } : null;
  }, [route, leads, fu]);
  const personR = useRef(person);
  personR.current = person;

  /* ---------------- state */
  const [view, setView, viewR] = useRS<View>('empty');
  const [msgs, setMsgsS] = useState<Msg[]>([]);
  const msgsR = useRef<Msg[]>([]);
  const setMsgs = (fn: (m: Msg[]) => Msg[]) => { const n = fn(msgsR.current); msgsR.current = n; setMsgsS(n); };
  const [busy, setBusyS, busyR] = useRS<Phase | null>(null);
  const [voice, setVoice, voiceR] = useRS(false);
  const [mic, setMicS, micR] = useRS(false);
  const [micSw, setMicSw] = useState(false);
  const [sndOn, setSndOn] = useState(() => { try { return localStorage.getItem('tiaSfx') !== '0'; } catch { return true; } });
  const [draft, setDraft] = useState('');
  const [recording, setRecording] = useState(false);
  const [liveId, setLiveId] = useState<string | null>(null);
  const [speakId, setSpeakId] = useState<string | null>(null);
  const [errPulse, setErrPulse] = useState(false);
  const [peek, setPeek] = useState<number | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [glowS, setGlowS] = useState({ on: false, fast: false });
  const [wPref, setWPref] = useState(() => { try { return +(localStorage.getItem('tiaW') ?? '') || TIA_DEFAULT_WIDTH; } catch { return TIA_DEFAULT_WIDTH; } });
  const [hint, showHint] = useTiaHint();
  const hintR = useRef(showHint); hintR.current = showHint;
  const [kbs, setKbs] = useState<TiaKb[]>([]);
  const [kbCur, setKbCur] = useState(-1);
  const [kbEd, setKbEd] = useState(-1);
  const [sheetQ, setSheetQ] = useState<{ questions: { q: string; opts: string[] }[]; onDone: (a: string[]) => void; onCancel: () => void } | null>(null);
  const sheetR = useRef(sheetQ); sheetR.current = sheetQ;
  /* v1.11: several files at once */
  const [fq, setFqS] = useState<QFile[]>([]);
  const fqR = useRef<QFile[]>([]);
  const setFq = (n: QFile[]) => { fqR.current = n; setFqS(n); };
  const fqN = useRef(0);
  const wantKind = useRef('');
  const lastSend = useRef<{ files: File[]; text: string } | null>(null);
  const fileIn = useRef<HTMLInputElement>(null);
  const fileT = useRef<Record<number, number>>({});
  const pax = useRef<{ name: string; email: string; phone: string }[]>([]);
  const lostRows = useRef<Record<string, unknown[]>>({});
  const [tip, setTip] = useState<number | null>(null);
  const tipPend = useRef(false);
  const composer = useRef<TiaComposerHandle>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const glowEl = useRef<TiaGlowHandle>(null);
  const undos = useRef(new Map<string, { fn: () => void; base: ResultData }>());
  const invN = useRef(0);
  const toast = (m: string) => setToastMsg(m);

  /* ---------------- chips, context, placeholders */
  const sel = selection.length;
  const chips = sel ? ['Summarize these leads', 'Assign them'] : person ? ['Summarize this lead', 'Draft a follow-up', 'Add a note', 'Set a follow-up date'] : sub ? ['Summarize this application', 'Show program answers'] : ['Summary for today', 'Add Lead', 'Add Participant', 'Add Appointment', 'Add Task', 'Add Reminder', 'Add Placement', 'Add Invoice'];
  const hints = useMemo(() => ['Ask TIA anything…', ...chips.map((x) => `${x}…`)], [chips.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps
  const commands = useMemo(() => [...new Set([...chips, 'Summary for today', 'Show qualified leads', 'Overdue follow-ups', 'Add Lead', 'Import placements', 'Import leads', 'Import participants'])], [chips.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------------- messages */
  const mapMsg = (mid: string, fn: (m: TiaMsg) => TiaMsg) => setMsgs((ms) => ms.map((m) => (m.id === mid && m.role === 'tia' ? fn(m) : m)));
  const addBlock = (mid: string, b: Block) => mapMsg(mid, (m) => ({ ...m, blocks: [...m.blocks, b] }));
  const patchBlock = (mid: string, bid: string, patch: Partial<Block>) => mapMsg(mid, (m) => ({ ...m, blocks: m.blocks.map((b) => (b.id === bid ? ({ ...b, ...patch } as Block) : b)) }));
  const replaceBlock = (mid: string, bid: string, nb: Block | null) => mapMsg(mid, (m) => ({ ...m, blocks: nb ? m.blocks.map((b) => (b.id === bid ? nb : b)) : m.blocks.filter((b) => b.id !== bid) }));
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => { const t = window.setTimeout(fn, ms); timers.current.push(t); return t; };
  const engS = (st: Parameters<typeof setTiaEngineState>[0]) => setTiaEngineState(st);

  /* ---------------- glow + voice */
  const voiceTurn = useRef(false);
  const mode = useRef<'wake' | 'cap'>('wake');
  const glow = useRef((() => {
    let raf = 0; let st: string | null = null; let pulse = 0; let lvl = 0.3; let an: AnalyserNode | null = null; let buf: Uint8Array | null = null; let actx: AudioContext | null = null; let stream: MediaStream | null = null;
    const loop = (t: number) => {
      if (!st) { raf = 0; return; }
      const base = st === 'listen' ? 0.22 + 0.08 * Math.sin(t / 420) : 0.5 + 0.18 * Math.sin(t / 160);
      let lv0 = 0;
      if (an && buf) { an.getByteTimeDomainData(buf); let sum = 0; for (let i = 0; i < buf.length; i += 1) { const v = (buf[i] - 128) / 128; sum += v * v; } lv0 = Math.min(1, Math.sqrt(sum / buf.length) * 5); }
      pulse *= 0.92; lvl += (Math.max(base, lv0, pulse) - lvl) * 0.25;
      glowEl.current?.setLevel(lvl);
      raf = requestAnimationFrame(loop);
    };
    return {
      on(state: string) { st = state; setGlowS({ on: true, fast: state === 'reply' }); if (RM()) { glowEl.current?.setLevel(0.35); return; } if (!raf) raf = requestAnimationFrame(loop); },
      off() { st = null; setGlowS({ on: false, fast: false }); },
      pulse(v?: number) { pulse = Math.max(pulse, v ?? 0.8); },
      async tap() {
        if (an || !navigator.mediaDevices?.getUserMedia) return;
        try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; actx = new AC(); const src = actx.createMediaStreamSource(stream); an = actx.createAnalyser(); an.fftSize = 256; buf = new Uint8Array(an.fftSize); src.connect(an); } catch { an = null; }
      },
      untap() { try { stream?.getTracks().forEach((t) => t.stop()); void actx?.close(); } catch { /* closed */ } stream = null; actx = null; an = null; },
    };
  })()).current;

  /* ---------------- conversation engine */
  const setBusy = (phase: Phase | null) => {
    setBusyS(phase);
    engS(phase ? ENG[phase] : 'success');
    if (!phase && voiceTurn.current && mode.current !== 'cap') window.setTimeout(() => { if (!busyR.current && mode.current !== 'cap') { voiceTurn.current = false; glow.off(); } }, 900);
  };
  const speak = (t: string, mid?: string) => {
    if (!voiceR.current) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(t.replace(/<[^>]+>/g, ''));
      u.lang = 'en-US';
      const id = mid ?? [...msgsR.current].reverse().find((m) => m.role === 'tia')?.id ?? null;
      setSpeakId(id); setTiaTalking(true);
      u.onend = () => { setSpeakId(null); setTiaTalking(false); };
      speechSynthesis.speak(u);
    } catch { /* no speech */ }
  };
  const stop = (silent?: boolean) => {
    timers.current.forEach(clearTimeout); timers.current = [];
    if (busyR.current && !silent) {
      const last = [...msgsR.current].reverse().find((m) => m.role === 'tia');
      if (last) mapMsg(last.id, (m) => ({ ...m, phase: 'stopped', blocks: [...m.blocks, { id: uid('b'), t: 'text', rich: ['Stopped.'], upto: 99 }] }));
    }
    setBusy(null);
  };
  const toChat = () => { if (viewR.current !== 'chat') { releaseTiaEngine(); setView('chat'); setMsgs(() => []); } };
  const addUser = (text: string, files?: { name: string; size: string; sheet: boolean }[]) => { toChat(); setMsgs((ms) => [...ms, { id: uid('u'), role: 'user', text, files }]); };
  const respond = (steps: string[], fn: (mid: string) => void, phase: Phase = 'searching') => {
    setBusy('thinking');
    const mid = uid('m');
    setMsgs((ms) => [...ms, { id: mid, role: 'tia', phase: 'working', status: 'Thinking…', steps: [], blocks: [] }]);
    setLiveId(mid);
    let i = 0;
    later(() => setBusy(phase), 500);
    const next = () => {
      if (i < steps.length) { const s = steps[i]; i += 1; mapMsg(mid, (m) => ({ ...m, status: `${s}…` })); later(next, 650); }
      else { mapMsg(mid, (m) => ({ ...m, phase: 'done', steps })); fn(mid); }
    };
    later(next, 600);
  };
  const stream = (mid: string, text: Rich, cb?: () => void) => {
    const bid = uid('b');
    const total = richTokens(text);
    if (RM()) { addBlock(mid, { id: bid, t: 'text', rich: text, upto: total }); cb?.(); return; }
    addBlock(mid, { id: bid, t: 'text', rich: text, upto: 0 });
    setBusy('typing');
    let i = 0;
    const tick = () => {
      i += 3;
      patchBlock(mid, bid, { upto: i } as Partial<Block>);
      if (i < total) later(tick, 40); else { speak(plainOf(text), mid); cb?.(); }
    };
    tick();
  };
  /** Closes an answer: "Based on" chips (+ "Your records only"), follow-up chips, the hover tools row. */
  const finish = (mid: string, based?: BasedPart[] | null, fuChips?: string[] | null, scope = true) => {
    sfx('done');
    if (based) addBlock(mid, { id: uid('b'), t: 'based', parts: based, scope });
    if (fuChips) addBlock(mid, { id: uid('b'), t: 'chips', items: fuChips });
    addBlock(mid, { id: uid('b'), t: 'tools', at: Date.now(), feedback: null });
    setBusy(null);
  };
  const waitCard = (mid: string, kind: ConfirmKind, title: string, fields: TiaField[], note?: ConfirmNote, flow?: FlowKind) => {
    const p = title.split(' — ');
    const ck = flow ?? kind;
    addBlock(mid, { id: uid('b'), t: 'confirm', kind, flow, title: p[0], name: p.slice(1).join(' — '), icon: CK[ck]?.ic ?? 'task', fields, note, saving: false });
    window.setTimeout(() => setTiaLookAt(document.querySelector<HTMLElement>('.tia .tx-conf .tx-glow'), true), 60);
    setBusy(null); engS('waiting');
  };
  /** One result card (v1.6) in place of a confirm card, or at the end of a message. */
  const result = (mid: string, r: ResultData, bid?: string) => {
    const b: Block = { id: bid ?? uid('b'), t: 'result', r };
    if (bid) replaceBlock(mid, bid, b); else addBlock(mid, b);
  };

  /* ---------------- data writes (through the query cache; Undo restores the old rows) */
  const write = <T,>(resource: 'leads' | 'sample__followups', fn: (rows: T[]) => T[]) => {
    const key = resourceKey(resource);
    qc.setQueryDefaults(key, { staleTime: Infinity }); // a write stays until a real mutation + refetch exists
    qc.setQueryData<T[]>(key, (old) => fn(old ?? []));
  };
  const writeLeads = (fn: (r: LeadRow[]) => LeadRow[]) => write<LeadRow>('leads', fn);
  const writeFu = (fn: (r: FollowRow[]) => FollowRow[]) => write<FollowRow>('sample__followups', fn);
  /** Adds a row to a table resource (loads it first when it is not in the cache). Returns the undo, or `null` when the table has no row to copy. */
  const addRow = async (resource: string, build: (f: Fix) => NewRow | null): Promise<{ made: NewRow; undo: () => void } | null> => {
    const key = resourceKey(resource as ResourceKey);
    qc.setQueryDefaults(key, { staleTime: Infinity });
    const old = (qc.getQueryData(key) ?? await qc.fetchQuery({ queryKey: key, queryFn: () => api.get(resource as ResourceKey) })) as Fix;
    const made = build(old);
    if (!made) return null;
    qc.setQueryData(key, { ...old, rows: [made.row, ...old.rows] });
    return { made, undo: () => qc.setQueryData(key, (cur: Fix | undefined) => (cur ? { ...cur, rows: cur.rows.filter((r) => r.id !== made.row.id) } : cur)) };
  };

  /* ---------------- navigation + page reactions */
  const go = (path: string) => navigate(`/${path.replace(/^\/+/, '')}`);
  const goLeads = (cb: () => void) => { const was = D.current.route === 'leads'; if (!was) go('leads'); window.setTimeout(cb, was ? 60 : 700); };
  const setStatusFilter = (s: string | null) => setLeadsTable({ filters: s ? { status: [s] } : {} });
  const act = (a: Action) => {
    if (a.k === 'open') go(`lead/${a.id}`);
    else if (a.k === 'go') { go(a.path); window.setTimeout(() => touch(tableCard() ?? pageCard()), 700); }
    else if (a.k === 'filter') { setStatusFilter(a.status); setLeadsTable({ selection: [] }); goLeads(() => { touch(tableCard()); flashRows([...document.querySelectorAll<HTMLElement>('#page tbody tr[data-id]')].slice(0, 5).map((tr) => tr.dataset.id ?? '')); }); }
    else runR.current(a.text);
  };

  /* ---------------- flows context */
  const flowCtx = (): FlowCtx => {
    const d = D.current;
    const p = personR.current;
    return {
      me: d.me, programs: d.progs.length ? d.progs : ['Travel in Turkey'], leadNames: activeLeads(d.leads).slice(0, 8).map((l) => l.name), ctxLead: p?.name,
      staff: staffOf(d.tasks), people: activeLeads(d.leads).slice(0, 8).map((l) => l.name), hosts: d.hosts.length ? d.hosts : HOSTS, products: d.products.length ? d.products : PRODS,
    };
  };

  /* ---------------- intents */
  const leadRow = (r: LeadRow, right?: ListRowData['right']): ListRowData => ({ key: r.id, name: r.name, sub: `Assigned to ${ownerOf(r) || 'no one yet'}`, right: right ?? { pill: r.status }, act: { k: 'open', id: r.id } });
  const lastList = useRef<string[]>([]);
  const R = {
    say(h: string, fuChips?: string[]) { respond(['Reading your message'], (m) => stream(m, [h], () => finish(m, null, fuChips)), 'asking'); },
    openLead(id: string, name: string, iso: string) {
      respond(['Finding the lead'], (m) => {
        go(`lead/${id}`);
        stream(m, [`Opened `, { b: name }, ` for you${iso && iso < today() ? ` — the follow-up is ${daysLate(iso)} day${daysLate(iso) > 1 ? 's' : ''} late` : ''}.`], () => { window.setTimeout(() => touch(pageCard()), 300); finish(m, null, ['Draft a follow-up', 'Set a follow-up date']); });
      });
    },
    summary() {
      respond(['Checking your notes', 'Looking through your leads', 'Looking through your follow-ups'], (m) => {
        const { leads: L } = D.current;
        const nw = newSince(L), od = overdueList(L), qn = byStatus(L, 'Qualified').length, cn = byStatus(L, 'Contacted').length, nq = nw.filter((r) => r.status === 'Qualified').length;
        stream(m, ["Here's your day. ", { b: `${od.length} follow-up${od.length === 1 ? ' is' : 's are'} overdue` }, ` and ${nw.length} new lead${nw.length === 1 ? '' : 's'} came in since yesterday${nw.length ? ` — ${nq} of them ${nq === 1 ? 'is' : 'are'} already Qualified` : ''}.`], () => {
          addBlock(m, { id: uid('b'), t: 'stats', stats: [
            { value: nw.length, label: 'New leads since yesterday', act: { k: 'go', path: 'leads' } }, { value: qn, label: 'Qualified leads', act: { k: 'filter', status: 'Qualified' } },
            { value: od.length, label: 'Overdue follow-ups', warn: true, act: { k: 'run', text: 'Overdue follow-ups' } }, { value: cn, label: 'Contacted leads', act: { k: 'filter', status: 'Contacted' } }] });
          finish(m, [{ label: `Leads created since ${fmtDate(dayAdd(-1))}`, act: { k: 'go', path: 'leads' } }, ' · ', { label: `Follow-ups due before ${fmtDate(today())}`, act: { k: 'go', path: 'leads/follow-ups' } }], ['Overdue follow-ups', 'Show qualified leads', 'Add Lead']);
        });
      });
    },
    list(s: string) {
      respond(['Looking through your leads', 'Checking the answer'], (m) => {
        const r = byStatus(D.current.leads, s);
        lastList.current = r.slice(0, 5).map((x) => x.id);
        stream(m, ['You have ', { b: `${r.length} ${s} leads` }, '. Here are the newest 5.'], () => {
          addBlock(m, { id: uid('b'), t: 'list', icon: 'user', title: 'Leads', count: `5 of ${r.length}`, rows: r.slice(0, 5).map((x) => leadRow(x)), footer: { label: `View all ${r.length} in Leads`, act: { k: 'filter', status: s } } });
          finish(m, [{ label: `Leads · Status = ${s}`, act: { k: 'filter', status: s } }, ' · newest first · archived not included'], ['Only mine', 'Export to Excel', 'Assign them']);
        });
      });
    },
    overdue() {
      respond(['Looking through your follow-ups'], (m) => {
        const r = overdueList(D.current.leads);
        if (!r.length) {
          stream(m, ['Nothing is overdue — every follow-up is on time.'], () => { addBlock(m, { id: uid('b'), t: 'nil', title: 'No overdue follow-ups', text: 'Every follow-up is on time.', icon: 'clock' }); finish(m, null, ['Summary for today']); });
          return;
        }
        const o = r[0];
        stream(m, [{ b: `${r.length} follow-up${r.length > 1 ? 's' : ''}` }, ` ${r.length > 1 ? 'are' : 'is'} past ${r.length > 1 ? 'their' : 'its'} date. ${o.row.name.split(' ')[0]} is the oldest — ${daysLate(o.iso)} day${daysLate(o.iso) > 1 ? 's' : ''}.`], () => {
          addBlock(m, { id: uid('b'), t: 'list', icon: 'clock', title: 'Overdue follow-ups', count: r.length > 5 ? `5 of ${r.length}` : String(r.length),
            rows: r.slice(0, 5).map((x) => ({ key: x.row.id, name: x.row.name, sub: `Assigned to ${ownerOf(x.row) || 'no one yet'}`, right: { late: fmtDate(x.iso) }, act: { k: 'open', id: x.row.id } as Action })), footer: { label: 'Open Follow-ups', act: { k: 'go', path: 'leads/follow-ups' } } });
          finish(m, [{ label: 'Follow-ups', act: { k: 'go', path: 'leads/follow-ups' } }, ` · due before ${fmtDate(today())} · not resolved`], [`Open ${o.row.name}`, 'Show qualified leads']);
        });
      });
    },
    mine() {
      respond(['Filtering by owner'], (m) => {
        const r = byStatus(D.current.leads, 'Qualified'), me = D.current.me, mine = r.filter((x) => ownerOf(x) === me);
        const by = OWNERS.map((o): [string, number] => [o, r.filter((x) => ownerOf(x) === o).length]).filter((x) => x[1]).sort((a, b) => b[1] - a[1]);
        stream(m, [mine.length ? `${mine.length} of them are yours.` : `None of the Qualified leads are assigned to you — most are with ${by.slice(0, 2).map((x) => `${x[0]} (${x[1]})`).join(' and ')}.`], () => finish(m, [`Leads · Status = Qualified · Assigned to = ${me}`], ['Assign them', 'Show qualified leads']));
      });
    },
    exportX(t = '') {
      const d = (XT.find((x) => new RegExp(x[0].replace(/s$/, ''), 'i').test(t)) ?? XT[0])[0];
      respond(['Preparing the sheet'], (m) => stream(m, ["I'll download that table as Excel and CSV — only the columns you see, with your current filters. Pick the table and confirm."], () => waitCard(m, 'export', 'Download table as a sheet', [
        { key: 's', label: 'Table', kind: 'select', options: XT.map((x) => x[0]), value: d },
      ])), 'asking');
    },
    addLead() {
      respond(['Reading your message'], (m) => stream(m, ["Fill what you know — I'll check for duplicates first."], () => {
        addBlock(m, { id: uid('b'), t: 'form', kind: 'lead', title: 'New lead', fields: LEAD_FIELDS(D.current.progs.length ? D.current.progs : ['Travel in Turkey']) });
        setBusy(null);
      }), 'asking');
    },
    /** Failure cards share one pattern: the head turns red, the result card says what did not happen and offers Retry. */
    fail(errorText: string, r: ResultData, ms: number, steps?: string[]) {
      setBusy('thinking');
      const mid = uid('m');
      setMsgs((ms2) => [...ms2, { id: mid, role: 'tia', phase: 'working', status: 'Thinking…', steps: [], blocks: [] }]);
      setLiveId(mid);
      const end = () => { setBusy(null); setErrPulse(true); mapMsg(mid, (m) => ({ ...m, phase: 'error', errorText, blocks: [{ id: uid('b'), t: 'result', r }] })); later(() => setErrPulse(false), 3000); };
      if (!steps) { later(end, ms); return; }
      let i = 0;
      later(() => setBusy('searching'), 500);
      const nx = () => { if (i < steps.length) { mapMsg(mid, (m) => ({ ...m, status: `${steps[i]}…` })); i += 1; later(nx, i < steps.length ? 650 : ms); } else end(); };
      nx();
    },
    error() { R.fail('Something went wrong', { tone: 'err', kind: 'error', title: 'Something went wrong', sub: 'Nothing was changed.', name: 'Leads', meta: "Couldn't reach your leads right now.", icon: 'user', retry: 'Summary for today' }, 1400); },
    stepFail() {
      R.fail('Stopped at “Looking through your follow-ups”', { tone: 'err', kind: 'step', title: "A step didn't finish", sub: 'Nothing was changed.', name: 'Looking through your follow-ups', meta: 'Step 3 of 3 · the tool did not respond', icon: 'clock', retry: 'Summary for today' }, 1000,
        ['Checking your notes', 'Looking through your leads', 'Looking through your follow-ups']);
    },
    offline(t: string) { R.fail("You're offline", { tone: 'err', kind: 'net', title: "Can't reach Tia right now", sub: 'Check your connection — nothing was sent or changed.', name: 'Connection lost', meta: 'Tia needs a connection to read your data.', icon: 'warn', retry: t || 'Summary for today' }, 900); },
    noAccess() {
      respond(['Checking what you can see'], (m) => stream(m, ["That one isn't something I can open for you."], () => {
        result(m, { tone: 'lock', kind: 'perm', title: 'No access', sub: 'Tia only reads your own records. This is outside them.', name: 'Your records only', meta: 'Ask an admin if you need wider access.', icon: 'user' });
        finish(m, null, ['Summary for today', 'Show qualified leads']);
      }), 'asking');
    },
    subSummary() {
      const r = D.current.sub; if (!r) return;
      respond(['Reading the application', 'Checking the answers'], (m) => {
        const pc = r.app ? `${r.app.percent}%` : ''; const st = r.app?.status ?? '';
        stream(m, [{ b: r.name }, "'s application", ...(pc ? [' is ', { b: pc }, ' answered'] : []), ...(st ? [' and its status is ', { b: st }] : []), '.'], () => {
          addBlock(m, { id: uid('b'), t: 'record', title: 'Submission', small: r.app?.id ?? r.code, rows: [['Participant', r.name], ['Email', r.email || '—'], ['Phone', r.phone || '—'], ['Program', r.program || '—'], ...(st ? [['Status', st] as [string, string]] : [])], gaps: [] });
          finish(m, [{ label: `${r.name} · Application`, act: { k: 'go', path: `profile/${r.id}` } }], ['Show program answers']);
        });
      });
    },
    answers() {
      const r = D.current.sub; if (!r) return;
      /* prototype `saAns(r).main`: the answers are made from the id number */
      const n = Number(String(r.id).replace(/\D/g, '')) || 0;
      const a: [string, string][] = [['Full Name', r.name], ['Email', r.email], ['Phone Number', r.phone], ['Date of Birth', ['12 Mar 2004', '02 Aug 2003', '21 Jan 2005', '09 Nov 2002'][n % 4]], ['Gender', n % 2 ? 'Female' : 'Male'], ['Nationality', 'Egypt']];
      respond(['Reading the application', 'Checking the answer'], (m) => {
        stream(m, ['Here are the answers ', { b: r.name.split(' ')[0] }, ' gave in the application.'], () => {
          addBlock(m, { id: uid('b'), t: 'record', title: 'Program answers', small: r.app?.id ?? r.code, rows: a.map(([k, v]) => [k, v || '—']), gaps: [] });
          finish(m, [{ label: `${r.name} · Application tab`, act: { k: 'go', path: `profile/${r.id}` } }], ['Summarize this application']);
        });
      });
    },
    noSub() {
      respond(['Looking for the application'], (m) => stream(m, ["There's no application open to read."], () => {
        addBlock(m, { id: uid('b'), t: 'nil', title: 'No application in context', text: 'Open a participant first, then ask about their answers.', icon: 'user' });
        finish(m, null, ['Summary for today']);
      }), 'asking');
    },
    notSure() {
      respond(['Reading your message', 'Checking the answer'], (m) => stream(m, ["I couldn't confirm that from the data I retrieved — can you rephrase or narrow it?"], () => {
        addBlock(m, { id: uid('b'), t: 'unsure' });
        finish(m, null, ['Summary for today', 'Show qualified leads', 'Overdue follow-ups']);
      }), 'asking');
    },
    items(k: 'programs' | 'members' | 'hosts' | 'statuses' | 'products') {
      const d = D.current;
      const fx = (x: unknown) => ((x as Fix | undefined)?.rows ?? []);
      const L = ((): { ic: string; ttl: string; noun: string; rows: [string, string][]; go: string; lbl: string } => {
        if (k === 'programs') {
          const ex = ((progQ.data ?? []) as unknown as { name: string }[]).map((p): [string, string] => [p.name, 'Cultural Exchange']);
          const sa = ((saQ.data as unknown as { rows?: { cells: { a?: string }[] }[] } | undefined)?.rows ?? []).map((r): [string, string] => [r.cells[0]?.a ?? '', 'Study Abroad']).filter((x) => x[0]);
          return { ic: 'cal', ttl: 'Programs', noun: 'programs', rows: [...ex, ...sa], go: 'programs', lbl: 'View all in Programs' };
        }
        if (k === 'members') return { ic: 'user', ttl: 'Members', noun: 'members', rows: OWNERS.map((o): [string, string] => [o, `${activeLeads(d.leads).filter((r) => ownerOf(r) === o).length} leads assigned`]), go: 'system-users', lbl: 'View all in Users' };
        if (k === 'hosts') return { ic: 'building', ttl: 'Host companies', noun: 'host companies', rows: fx(hostQ.data).map((r): [string, string] => [String(r.cells[0]?.name ?? ''), [r.cells[6]?.t, r.cells[7]?.t].filter(Boolean).join(', ')]), go: 'host-companies', lbl: 'View all in Host Companies' };
        if (k === 'statuses') {
          const c: Record<string, number> = {};
          fx(d.tasks).forEach((r) => { const s = String(r.cells[4]?.v ?? ''); if (s) c[s] = (c[s] ?? 0) + 1; });
          return { ic: 'task', ttl: 'Task statuses', noun: 'task statuses', rows: Object.keys(c).map((s): [string, string] => [s, `${c[s]} task${c[s] > 1 ? 's' : ''}`]), go: 'tasks', lbl: 'View all in Tasks' };
        }
        return { ic: 'receipt', ttl: 'Products', noun: 'products', rows: fx(prodQ.data).map((r): [string, string] => [String(r.cells[0]?.a ?? ''), `${String(r.cells[0]?.b ?? '').replace('#', '')} · ${r.cells[3]?.t ?? 0} purchases · ${money(parseFloat(String(r.cells[4]?.t ?? '0'))).replace('.00', '')}`]), go: 'accounting', lbl: 'View all in Accounting' };
      })();
      respond([`Looking through ${L.noun}`, 'Checking the answer'], (m) => {
        const n = L.rows.length;
        if (!n) {
          stream(m, [`There are no ${L.noun} yet.`], () => { addBlock(m, { id: uid('b'), t: 'nil', title: `No ${L.noun} found`, text: 'Nothing to show here yet.', icon: L.ic }); finish(m, null, ['Summary for today']); });
          return;
        }
        stream(m, [`There ${n === 1 ? 'is' : 'are'} `, { b: `${n} ${n === 1 ? L.noun.replace(/ies$/, 'y').replace(/s$/, '') : L.noun}` }, `${n > 5 ? '. Here are the first 5' : ''}. The full table is on its page.`], () => {
          addBlock(m, { id: uid('b'), t: 'list', icon: L.ic, title: L.ttl, count: n, rows: L.rows.slice(0, 5).map((x, i) => ({ key: `${i}`, name: x[0], sub: x[1] })), footer: { label: L.lbl, act: { k: 'go', path: L.go } } });
          finish(m, [{ label: L.ttl, act: { k: 'go', path: L.go } }], ['Summary for today', 'Show qualified leads'], false);
        });
      });
    },
    search(term: string) {
      respond(['Looking through your leads'], (m) => {
        const t = term.toLowerCase();
        const r = D.current.leads.filter((x) => String(x.name).toLowerCase().includes(t) || String(x.email ?? '').toLowerCase().includes(t)).slice(0, 5);
        if (!r.length) {
          stream(m, [`I couldn't find a lead matching “${term}”.`], () => { addBlock(m, { id: uid('b'), t: 'nil', title: 'No leads found', text: `Nothing matches “${term}”. Try a name or an email.`, icon: 'user' }); finish(m, null, ['Show qualified leads', 'Add Lead']); });
          return;
        }
        stream(m, ['Found ', { b: `${r.length} lead${r.length > 1 ? 's' : ''}` }, ` matching “${term}”.`], () => {
          addBlock(m, { id: uid('b'), t: 'list', icon: 'user', title: 'Leads', count: String(r.length), rows: r.map((x) => leadRow(x)), footer: { label: 'Open Leads', act: { k: 'go', path: 'leads' } } });
          finish(m, [`Leads · name or email contains “${term}”`], ['Show qualified leads']);
        });
      });
    },
    notes() {
      const l = personR.current; if (!l) return;
      respond(['Reading the notes'], (m) => {
        const n = D.current.noteCount(l.id);
        if (!n.length) {
          stream(m, [{ b: l.name }, ' has no notes yet.'], () => { addBlock(m, { id: uid('b'), t: 'nil', title: 'No notes yet', text: `Nothing has been written about ${l.name.split(' ')[0]} so far.`, icon: 'task' }); finish(m, null, ['Add a note', 'Summarize this lead']); });
          return;
        }
        stream(m, [{ b: l.name }, ' has ', { b: `${n.length} note${n.length > 1 ? 's' : ''}` }, '.'], () => {
          addBlock(m, { id: uid('b'), t: 'list', icon: 'task', title: 'Notes', count: n.length, rows: n.slice(0, 3).map((x, i) => ({ key: `${i}`, name: x.t, sub: `${x.by} · ${x.at}` })) });
          finish(m, [`${l.name} · notes`], ['Add a note', 'Summarize this lead']);
        });
      });
    },
    leadSummary() {
      const l = personR.current; if (!l) return;
      respond(['Reading the lead', 'Checking notes and follow-ups', 'Checking programs'], (m) => {
        const f = nextFollowUp(l);
        const n = D.current.noteCount(l.id).length;
        const gaps = [!f && 'No follow-up date', !l.rank && 'No rank', l.age === '' && 'No birth date', l.eng === '' && 'No English level'].filter(Boolean) as string[];
        stream(m, [{ b: l.name }, ' is ', l.status ? { b: l.status } : 'without a status', l.prog.length ? `, interested in ${l.prog.join(', ')}` : '', `, ${l.assigned ? `assigned to ${l.assigned}` : 'not assigned yet'}.${gaps.length ? ' The gaps to act on are below.' : ''}`], () => {
          addBlock(m, { id: uid('b'), t: 'record', title: 'Lead', small: l.code, rows: [['Email', l.email], ['Phone Number', l.phone || '—'], ['Status', l.status || '—'], ['Next follow-up', f ? fmtDate(f) : '—'], ['Assigned to', l.assigned || 'Unassigned'], ['Created', fmtDate(l.created)]], gaps });
          finish(m, [`${l.name} · lead record, notes (${n}), follow-ups`], ['Set a follow-up date', 'Draft a follow-up', 'Add a note']);
        });
      });
    },
    draft(kind: '' | 'formal' | 'short') {
      const l = personR.current; if (!l) return;
      const f = l.name.split(' ')[0], p = l.prog[0] ?? 'our programs', first = D.current.me.split(' ')[0];
      const txt = kind === 'short' ? `Hi ${f}, thanks for your time today! Shall I send the ${p} application link? — ${first}`
        : kind === 'formal' ? `Dear ${f},\n\nThank you for speaking with us today about ${p}. As a next step, we would be glad to send you the application link or arrange a short call this week, whichever you prefer.\n\nKind regards,\n${D.current.me}`
          : `Hi ${f},\n\nGreat speaking with you today! Applications for ${p} are open now, so this is a good moment to start. Would you like me to send the application link, or shall we do a quick call this week to walk through it together?\n\nBest regards,\n${D.current.me}`;
      respond(['Reading the lead', 'Checking notes'], (m) => stream(m, [`Here's a draft for ${f}.`], () => { addBlock(m, { id: uid('b'), t: 'draft', title: 'Follow-up message', small: 'WhatsApp / Email', text: txt }); finish(m, null, ['Make it shorter', 'Make it more formal', 'Set a follow-up date']); }));
    },
    note() {
      const l = personR.current; if (!l) return;
      respond(['Reading the lead'], (m) => stream(m, [`I'll add this note to ${l.name}. Edit it if you like.`], () => waitCard(m, 'note', `Add note — ${l.name}`, [{ key: 't', label: 'Note', kind: 'textarea', maxLength: 500, value: `Reviewed today (${fmtDate(today())}).` }])), 'asking');
    },
    setFu() {
      const l = personR.current; if (!l) return;
      const busyDays = new Set(D.current.fu.filter((r) => r.assigned === l.assigned && r.fst !== 'Resolved').map((r) => isoFromText(r.fdate)));
      let d = dayAdd(2);
      for (let i = 2; i < 9 && busyDays.has(d); i += 1) d = dayAdd(i + 1);
      respond(['Checking follow-ups that day'], (m) => stream(m, [`${fmtDate(d)} works — no other follow-ups that day.`], () => waitCard(m, 'fu', `Set follow-up — ${l.name}`, [
        { key: 'd', label: 'Follow-up date', kind: 'date', min: today(), value: d }, { key: 'c', label: 'Channel', kind: 'select', options: ['WhatsApp', 'Call', 'Email'], value: 'WhatsApp' }])), 'asking');
    },
    selSummary() {
      const ids = D.current.selection; const r = ids.map((id) => D.current.leads.find((x) => x.id === id)).filter(Boolean) as LeadRow[];
      respond(['Reading the selected leads'], (m) => {
        const cnt: Record<string, number> = {};
        r.forEach((x) => { const p = x.prog?.[0]; if (p) cnt[p] = (cnt[p] ?? 0) + 1; });
        const top = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
        stream(m, ['Of these ', { b: String(r.length) }, `: ${r.filter((x) => x.status === 'Qualified').length} Qualified, ${r.filter((x) => !nextFollowUp(x)).length} without a follow-up date, ${r.filter((x) => !ownerOf(x)).length} unassigned.`, ...(top ? [' Most are interested in ', { b: top[0] }, '.'] : [])],
          () => finish(m, [`${r.length} selected lead${r.length > 1 ? 's' : ''}`], ['Assign them']));
      });
    },
    assign() {
      const ids = D.current.selection; const r = ids.map((id) => D.current.leads.find((x) => x.id === id)).filter(Boolean) as LeadRow[];
      respond(['Checking team load'], (m) => {
        const load = OWNERS.map((o): [string, number] => [o, activeLeads(D.current.leads).filter((x) => ownerOf(x) === o).length]).sort((a, b) => a[1] - b[1]);
        const pick = load[0][0];
        stream(m, [`${pick.split(' ')[0]} has the lightest load (${load[0][1]} active leads), so I'd assign them to ${pick.split(' ')[0]}.`], () => waitCard(m, 'assign', `Assign ${r.length} lead${r.length > 1 ? 's' : ''}`,
          [{ key: 'o', label: 'Assigned to', kind: 'select', options: OWNERS, value: pick, menuField: 'Assigned to' }], { text: `${r.slice(0, 6).map((x) => x.name).join(', ')}${r.length > 6 ? ` and ${r.length - 6} more` : ''}` }));
      }, 'asking');
    },
    assignFiltered() {
      const ids = lastList.current.length ? lastList.current : byStatus(D.current.leads, 'Qualified').slice(0, 5).map((x) => x.id);
      setLeadsTable({ selection: ids });
      D.current.selection = ids;
      if (D.current.route !== 'leads') { go('leads'); later(() => R.assign(), 700); } else R.assign();
    },
    open(path: string, label: string) {
      respond([`Opening ${label}`], (m) => {
        go(path);
        stream(m, ['Opened ', { b: label }, ' for you.'], () => { window.setTimeout(() => touch(tableCard() ?? pageCard()), 700); finish(m, null, null); });
      }, 'asking');
    },
    /** "Add …": the question sheet first (when the flow has questions), then the form, the confirm card and the result card. */
    /** "Add Placement" (v1.14): the 3-step form in the drawer, over the chat. */
    plForm() {
      const b = placements.plBatch({});
      respond(FL.placement.steps, (m) => stream(m, ["Here's the placement form. It has three steps: placement, position and housing."], () => {
        placements.checkAll(b);
        const id = placements.register(b);
        bulkWait(m, id, 'Add placement', 'building');
        window.setTimeout(() => { if (openR.current && !document.querySelector('#tiaM')) placements.open(b); }, 350);
      }), 'asking');
    },
    bulkHelp(kind: string) {
      wantKind.current = kind || '';
      const d = placements.BD[kind];
      respond(['Reading your message'], (m) => stream(m, [d ? `Attach the files and I'll read them. ${kind === 'placement' ? 'A PDF can hold one placement or several. An Excel or CSV sheet has a placement per row.' : `Use one Excel or CSV sheet with a ${d.one} per row.`} You review every row before anything is added.` : 'I can add many records from files. What are you adding?'], () => {
        if (d) addBlock(m, { id: uid('b'), t: 'pick', kind });
        finish(m, null, d ? null : ['Import placements', 'Import leads', 'Import participants']);
      }), 'asking');
    },
    bulkAgain(k: string) {
      const last = lastSend.current;
      if (!last) { R.bulkHelp(k); return; }
      if (k) wantKind.current = k;
      bulkRead(last.files, last.text);
    },
    flow(kind: FlowKind) {
      if (kind === 'placement') { R.plForm(); return; }
      const d = FL[kind];
      respond(d.steps, (m) => stream(m, [d.intro], () => {
        const c = flowCtx();
        const form = (mid: string, pre: FlowValues) => {
          addBlock(mid, { id: uid('b'), t: 'form', kind, title: d.title, fields: flowFields(kind, flowCtx(), pre) });
          setBusy(null);
        };
        const qs = d.ask?.(c);
        if (!qs?.length) { form(m, {}); return; }
        setBusy(null);
        finish(m, null, null);
        setSheetQ({
          questions: qs,
          onDone: (ans) => respond(['Preparing the form'], (m2) => stream(m2, ["Got it — here's the form with your answers filled in. Complete the rest."], () => form(m2, d.pre?.(ans) ?? {})), 'asking'),
          onCancel: () => respond(['Reading your message'], (m2) => stream(m2, ['No problem.'], () => {
            result(m2, { tone: 'cancel', kind, title: 'Cancelled', sub: 'Nothing was changed.', name: d.title, meta: 'No record was created', icon: CK[kind].ic });
            finish(m2, null, ['Summary for today', d.title.replace('New ', 'Add ')]);
          }), 'asking'),
        });
      }), 'asking');
    },
  };

  const run = (text: string) => {
    if (busyR.current) return;
    if (!openR.current) openTia();
    addUser(text);
    const t = text.toLowerCase(), n = D.current.selection.length, l = personR.current;
    if (navigator.onLine === false || /offline|network|time ?out|timed out|connection/.test(t)) return R.offline(text);
    if (/tool (fail|error)|step (fail|error)|stopped at/.test(t)) return R.stepFail();
    if (/error|fail/.test(t)) return R.error();
    {
      const k = /placement/.test(t) ? 'placement' : /participant/.test(t) ? 'participant' : /\blead/.test(t) ? 'lead' : '';
      if (/files again/.test(t)) return R.bulkAgain('');
      if (/from (these|the|those) files?/.test(t)) return R.bulkAgain(k);
      if (/\b(import|bulk|upload)\b|\b(multiple|many|several)\b.*\b(leads|participants|placements)\b|\bfrom (a |an )?(files?|sheets?|excel|csv|pdfs?)\b/.test(t) && (k || /import|bulk/.test(t))) return R.bulkHelp(k);
    }
    const sb = D.current.sub;
    if (/answers?\b/.test(t) && /program|application|submission|show|their/.test(t)) return sb ? R.answers() : R.noSub();
    if (sb && /application|submission|this/.test(t) && /summar|this|overview/.test(t)) return R.subSummary();
    if (/commissions?|payroll|salary|salaries|all agencies|other users|billing|subscription/.test(t)) return R.noAccess();
    if (!/\b(add|new|create|schedule|set up)\b/.test(t)) {
      if (/\bprograms?\b/.test(t) && /\b(show|list|what|which|how many|see|all)\b/.test(t)) return R.items('programs');
      if (/\b(members?|team|users?)\b/.test(t) && /\b(show|list|what|which|how many|see|who|all)\b/.test(t)) return R.items('members');
      if (/\bhosts?\b|host compan/.test(t)) return R.items('hosts');
      if (/task status|statuses/.test(t)) return R.items('statuses');
      if (/\bproducts?\b/.test(t)) return R.items('products');
    }
    if (n && /summarize these/.test(t)) return R.selSummary();
    if (n && /assign/.test(t)) return R.assign();
    if (l && /this lead/.test(t)) return R.leadSummary();
    if (l && /draft|follow-up message|formal|shorter/.test(t)) return R.draft(/formal/.test(t) ? 'formal' : /shorter/.test(t) ? 'short' : '');
    if (l && /\b(show|see|list|what|any|read)\b.*\bnotes?\b|^notes?\??$/.test(t)) return R.notes();
    if (l && /note/.test(t)) return R.note();
    if (l && /follow-up date|follow up date|set a follow/.test(t)) return R.setFu();
    const flw = ([['participant', /participant/], ['appointment', /appointment/], ['task', /\btasks?\b/], ['reminder', /reminder/], ['placement', /placement/], ['invoice', /invoice/]] as [FlowKind, RegExp][]).find((x) => x[1].test(t));
    if (flw && /\b(add|new|create|schedule|set up|help me)\b/.test(t)) return R.flow(flw[0]);
    if (flw && flw[0] !== 'appointment' && /\b(show|open|view|list|go to|see)\b/.test(t)) {
      const M: Record<string, [string, string]> = { participant: ['all-participants', 'Participants'], task: ['tasks', 'Tasks'], reminder: ['reminders', 'Reminders'], placement: ['all-placements', 'Placements'], invoice: ['accounting', 'Invoices'] };
      return R.open(M[flw[0]][0], M[flw[0]][1]);
    }
    if (/summary|today|my day/.test(t)) return R.summary();
    if (/overdue/.test(t)) return R.overdue();
    if (/qualified|show.*lead|all leads/.test(t)) return R.list('Qualified');
    if (/contacted/.test(t)) return R.list('Contacted');
    if (/add lead|new lead|create lead/.test(t)) return R.addLead();
    if (/only mine/.test(t)) return R.mine();
    if (/export|download|spreadsheet|\bsheet\b|excel|csv|xlsx/i.test(t)) return R.exportX(t);
    if (/assign them/.test(t)) return R.assignFiltered();
    const fm = /^(?:find|search)\s+(?:for\s+)?(?:a\s+)?(?:lead\s+)?(.{2,})$/.exec(text.trim().toLowerCase());
    if (fm) return R.search(fm[1].replace(/[?.!]+$/, ''));
    const om = /^open (.+)$/.exec(t);
    if (om) {
      const nm = om[1].trim();
      const x = activeLeads(D.current.leads).find((r) => r.name.toLowerCase() === nm);
      if (x) return R.openLead(x.id, x.name, nextFollowUp(x));
      const f = D.current.fu.find((r) => r.name.toLowerCase() === nm); // **[OUT OF SCOPE – suggestion]** the sample follow-ups belong to people who are not in the 25 sample leads
      if (f) return R.openLead(f.id, f.name, isoFromText(f.fdate));
    }
    if (AR.test(text)) return R.say('أقدر أساعدك في العملاء والمشاركين والمواعيد والمهام والتذكيرات. جرّب واحد من دول:', ['Summary for today', 'Add Lead', 'Add Task']);
    if (/\?\s*$|^(how|what|which|who|when|why|where|is|are|do|does|can|could|show|list|find|give|tell)\b/.test(t)) return R.notSure();
    return R.say('I can help with leads, participants, appointments, tasks, reminders, placements and invoices. Here are a few things to try:', ['Summary for today', 'Add Lead', 'Add Task', 'Add Appointment']);
  };
  const runR = useRef(run); runR.current = run;

  /* ---------------- forms and confirmations */
  const validateLead = (v: TiaValues) => {
    const er: TiaErrors = {};
    if (!v.n.trim()) er.n = 'Enter the full name';
    const e = emailError(v.e.trim().toLowerCase());
    if (e) er.e = e;
    return er;
  };
  const validateForm = (b: Extract<Block, { t: 'form' }>, v: TiaValues) => (b.kind === 'lead' ? validateLead(v) : checkFlow(b.kind, v));
  const trimmed = (v: TiaValues): FlowValues => Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x.trim()]));
  const submitForm = (mid: string, bid: string, raw: TiaValues) => {
    const msg = msgsR.current.find((m) => m.id === mid && m.role === 'tia') as TiaMsg | undefined;
    const b = msg?.blocks.find((x) => x.id === bid);
    if (!b || b.t !== 'form') return;
    replaceBlock(mid, bid, null);
    const v = trimmed(raw);
    if (b.kind === 'lead') {
      const n = v.n, e = v.e.toLowerCase(), p = v.p, g = v.g;
      const digits = p.replace(/\D/g, '').slice(-9);
      const dup = D.current.leads.find((l) => l.email === e || (digits && phoneOf(l).replace(/\D/g, '').endsWith(digits)));
      respond(['Checking for duplicates'], (m) => stream(m, dup ? ['Heads up — ', { b: `${dup.name} (${dup.code})` }, ` already has this ${dup.email === e ? 'email' : 'phone number'}. Create anyway?`] : ['No duplicates found. Review and confirm.'], () => {
        if (dup) addBlock(m, { id: uid('b'), t: 'list', icon: 'user', title: 'Possible duplicate', count: '1', rows: [leadRow(dup)] });
        waitCard(m, 'lead', `Create lead — ${n}`, [
          { key: 'n', label: 'Full name', required: true, maxLength: 80, value: n }, { key: 'e', label: 'Email', required: true, maxLength: 80, value: e }, { key: 'p', label: 'Phone Number', value: p },
          { key: 'g', label: 'Programs', kind: 'select', options: D.current.progs, value: g, menuField: 'Programs' }]);
      }), 'asking');
      return;
    }
    const kind = b.kind, c = flowCtx();
    respond(['Checking the details'], (m) => stream(m, FL[kind].say(v, c), () => waitCard(m, 'gen', FL[kind].conf(v), flowFields(kind, c, v), kind === 'invoice' ? { total: true } : undefined, kind)), 'asking');
  };
  const doing = (mid: string, bid: string, fn: () => void | Promise<void>) => { patchBlock(mid, bid, { saving: true } as Partial<Block>); setBusy('doing'); later(() => { setBusy(null); void fn(); }, 900); };
  /** The confirm card turns into the "created" result card; Undo puts everything back. */
  const done = (mid: string, bid: string, kind: string, o: { name: string; meta?: string; chips?: string[]; open?: Action; dl?: string }, undo?: () => void) => {
    const k = CK[kind];
    const base: ResultData = { tone: 'ok', kind, title: k.ttl, sub: k.sub, name: o.name, meta: o.meta, person: k.person, icon: k.ic };
    if (undo) undos.current.set(bid, { fn: undo, base });
    result(mid, { ...base, chips: o.chips, open: o.open, dl: o.dl, undoable: !!undo, burst: true }, bid);
  };
  const undo = (mid: string, bid: string) => {
    const u = undos.current.get(bid); if (!u) return;
    u.fn(); undos.current.delete(bid);
    result(mid, { ...u.base, tone: 'undo', title: 'Undone', sub: 'Change reverted — nothing was kept.' }, bid);
  };
  const failCard = (mid: string, bid: string, r: ResultData) => { result(mid, r, bid); };
  const confirm = (mid: string, b: Extract<Block, { t: 'confirm' }>, v: TiaValues): TiaErrors | void => {
    const bid = b.id, p = personR.current;
    if (b.kind === 'bulk') { confirmBulk(mid, b); }
    else if (b.kind === 'lead') {
      const name = (v.n ?? '').trim(), email = (v.e ?? '').trim();
      const er: TiaErrors = {};
      if (!name) er.n = 'Enter the full name';
      if (!EMAIL_RE.test(email)) er.e = emailError(email.toLowerCase());
      if (Object.keys(er).length) { toast('Enter a full name and a valid email'); return er; }
      doing(mid, bid, () => {
        const i = D.current.leads.length;
        const l = {
          id: `LT${Date.now().toString(36)}`, name, code: `#${9847253 + 37 * i}`, email: email.toLowerCase(), assigned: '', status: '', rank: '', dup: false, archived: false, prog: [v.g], labels: [], progs: [], src: '', created: today(), upd: '0', ln: 0, mn: 0, ref: '', si: null, lnLatest: null,
          f: { eng: '', uni: '', age: '', phone: parsePhone(v.p ?? '') ?? ['', ''], wa: null, screen: '', gender: '', partner: '' },
        } as unknown as LeadRow;
        writeLeads((r) => [l, ...r]);
        setStatusFilter(null);
        goLeads(() => { touch(tableCard()); flashRows([l.id]); });
        done(mid, bid, 'lead', { name: l.name, meta: `${l.email} · ${l.code}`, chips: [v.g, 'New lead'].filter(Boolean), open: { k: 'open', id: l.id } }, () => writeLeads((r) => r.filter((x) => x.id !== l.id)));
      });
    } else if (b.kind === 'note' && p) {
      const t = (v.t ?? '').trim();
      if (!t) { toast('Write the note first'); return { t: 'Write the note first' }; }
      doing(mid, bid, () => {
        const stamp = { on: today(), by: D.current.me, at: fmtDate(today()) };
        const before = p.fromLead ? D.current.leads.find((x) => x.id === p.id) : D.current.fu.find((x) => x.id === p.id);
        /* the note joins the record's notes list too (the Lead Notes popover shows it) */
        const lr = p.fromLead ? (before as LeadRow | undefined) : undefined;
        const undoNote = addNote(`${p.fromLead ? 'leads' : 'followups'}|${p.id}|notes`, () => sampleNotes(p.id, 'notes', lr?.f?.partner ?? '', (before as { ln?: number } | undefined)?.ln ?? 0), { by: stamp.by, text: t, at: 'Just now' });
        if (p.fromLead) writeLeads((r) => r.map((x) => (x.id === p.id ? { ...x, ln: x.ln + 1, lnLatest: stamp } : x)));
        else writeFu((r) => r.map((x) => (x.id === p.id ? { ...x, ln: x.ln + 1, lnLatest: { at: stamp.at, by: stamp.by } } : x)));
        window.setTimeout(() => touch(pageCard()), 50);
        done(mid, bid, 'note', { name: t.length > 70 ? `${t.slice(0, 68)}…` : t, meta: `Note on ${p.name}`, chips: ['Note added'], open: { k: 'open', id: p.id } },
          () => { undoNote(); if (p.fromLead) writeLeads((r) => r.map((x) => (x.id === p.id ? (before as LeadRow) : x))); else writeFu((r) => r.map((x) => (x.id === p.id ? (before as FollowRow) : x))); });
      });
    } else if (b.kind === 'fu' && p) {
      const d = v.d, ch = v.c;
      if (!d || d < today()) { toast('Pick today or a later date'); return { d: 'Pick today or a later date' }; }
      doing(mid, bid, () => {
        const src = D.current.fu.find((x) => x.id === p.id);
        const f = { ...(src ?? {}), id: `FUT${Date.now().toString(36)}`, name: p.name, code: p.code, email: p.email, phone: p.phone, assigned: p.assigned, program: p.prog[0] ?? '', lstatus: p.status, ln: 1, lnLatest: { at: fmtDate(today()), by: D.current.me }, fst: d === today() ? 'Due today' : 'Upcoming', mn: 0, src: src?.src ?? '', rank: p.rank, labels: [], created: fmtDate(p.created), upd: fmtDate(today()), fdate: fmtDate(d), channel: ch, lnFollow: { kind: d === today() ? 'today' : 'upcoming', date: fmtDate(d) } } as unknown as FollowRow;
        writeFu((r) => [f, ...r]);
        const hadNfu = D.current.leads.find((x) => x.id === p.id)?.nfu ?? '';
        const setNfu = (nfu: string) => writeLeads((r) => r.map((x) => (x.id === p.id ? { ...x, nfu } : x)));
        if (p.fromLead) setNfu(hadNfu && hadNfu < d ? hadNfu : d);
        window.setTimeout(() => touch(pageCard()), 50);
        done(mid, bid, 'fu', { name: `Follow-up · ${fmtDate(d)}`, meta: `With ${p.name}`, chips: [ch], open: { k: 'open', id: p.id } }, () => { writeFu((r) => r.filter((x) => x.id !== f.id)); if (p.fromLead) setNfu(hadNfu); });
      });
    } else if (b.kind === 'assign') {
      const o = v.o, ids = [...D.current.selection];
      doing(mid, bid, () => {
        const before = new Map(D.current.leads.filter((r) => ids.includes(r.id)).map((r) => [r.id, r.assigned]));
        const names = D.current.leads.filter((r) => before.has(r.id)).map((r) => r.name);
        writeLeads((r) => r.map((x) => (before.has(x.id) ? { ...x, assigned: o } : x)));
        setLeadsTable({ selection: [] });
        goLeads(() => { touch(tableCard()); flashRows(ids); });
        done(mid, bid, 'assign', { name: `${before.size} lead${before.size > 1 ? 's' : ''} assigned`, meta: `Owner: ${o}`, chips: [...names.slice(0, 3), ...(names.length > 3 ? [`+${names.length - 3} more`] : [])] },
          () => writeLeads((r) => r.map((x) => (before.has(x.id) ? { ...x, assigned: before.get(x.id) ?? '' } : x))));
      });
    } else if (b.kind === 'export') {
      const s = v.s, t = XT.find((x) => x[0] === s) ?? XT[0];
      doing(mid, bid, () => {
        const same = D.current.route === t[1];
        if (!same) go(t[1]);
        window.setTimeout(() => dlTable(t[0], (d) => {
          if (!d) { failCard(mid, bid, { tone: 'err', kind: 'error', title: 'Something went wrong', sub: 'Nothing was downloaded.', name: s, meta: "Couldn't read this table.", icon: 'download', retry: 'Download a table' }); return; }
          done(mid, bid, 'export', { name: d.base, meta: `${d.rows.length} rows · ${d.cols.length} columns · .xlsx + .csv`, chips: [s, 'Excel', 'CSV', ...d.flt.slice(0, 3)], open: { k: 'go', path: t[1] }, dl: t[1] });
        }), same ? 400 : 900);
      });
    } else if (b.kind === 'gen' && b.flow) {
      const kind = b.flow, vv = trimmed(v), c = flowCtx();
      const er = checkFlow(kind, vv);
      if (Object.keys(er).length) { toast('Check the highlighted fields'); return er; }
      const failGen = () => failCard(mid, bid, { tone: 'err', kind: 'error', title: 'Something went wrong', sub: 'Nothing was saved.', name: FL[kind].title, meta: "Couldn't reach this table.", icon: CK[kind].ic, retry: FL[kind].title.replace('New ', 'Add ') });
      doing(mid, bid, async () => {
       try {
        let made: NewRow | null = null, undoFn: (() => void) | undefined, go1: string | undefined, flash: string | undefined, openA: Action | undefined;
        if (kind === 'task') { const r = await addRow('tasks', (f) => taskRow(f, vv, D.current.me)); if (r) { made = r.made; undoFn = r.undo; flash = r.made.row.id; } }
        else if (kind === 'reminder') { const r = await addRow('reminders__all-reminders', (f) => reminderRow(f, vv)); if (r) { made = r.made; undoFn = r.undo; } }
        else if (kind === 'invoice') { invN.current += 1; const t = FL.invoice.total!(vv, c); const r = await addRow('accounting__invoices', (f) => invoiceRow(f, vv, t, 700 + invN.current - 1)); if (r) { made = r.made; undoFn = r.undo; } }
        else if (kind === 'participant') {
          const r = await addRow(`ce-all-participants__${slugOf(vv.prog)}`, (f) => participantRow(f, vv, f.rows.length));
          if (r) { made = r.made; undoFn = r.undo; setCeProgram(vv.prog); flash = r.made.row.id; }
        }
        /* appointments go to the lead's Appointments tab (prototype `lpApList(lead).push(f)`, `S.lead.tab = "Appointments"`) */
        if (kind === 'appointment') {
          const l = D.current.leads.find((x) => x.name === vv.who);
          if (l) {
            const [, mo, dd] = vv.date.split('-').map(Number); const [hh, mi] = vv.time.split(':').map(Number); const on = vv.type === 'Online';
            undoFn = addLeadAppt(l.id, { id: `tia-${Date.now()}`, day: String(dd), month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][mo - 1], title: vv.title,
              time: `${hh % 12 || 12}:${String(mi).padStart(2, '0')} ${hh < 12 ? 'AM' : 'PM'}, Time Zone (Cairo)`, who: { name: vv.who, email: String((l as { email?: string }).email ?? '') },
              location: on ? 'meet' : 'place', locationText: on ? 'Online' : 'Onsite', status: 'Pending Schedule' as never, action: (on ? 'Join Meeting' : 'Go Location') as never });
            wantTab('lead', 'Appointments');
            openA = { k: 'open', id: l.id };
          }
          go1 = l ? `lead/${l.id}` : undefined;
        }
        else if (!made) { failGen(); return; }
        else { go1 = FL[kind].go; openA = { k: 'go', path: go1 }; }
        if (kind === 'reminder') wantTab('reminders', 'All reminders');
        if (go1) { go(go1); window.setTimeout(() => { if (flash) flashRows([flash]); touch(tableCard() ?? pageCard()); }, 700); }
        const o = flowCard(kind, vv, c, made?.code ?? '');
        done(mid, bid, kind, { ...o, open: openA }, undoFn);
       } catch { failGen(); }
      });
    }
  };
  const cancel = (mid: string, b: Extract<Block, { t: 'confirm' }>) => {
    const ck = CK[b.flow ?? b.kind] ?? CK.note;
    result(mid, { tone: 'cancel', kind: b.flow ?? b.kind, title: 'Cancelled', sub: 'Nothing was changed.', name: b.name || b.title, meta: b.name ? b.title : 'No change was made', icon: ck.ic, person: ck.person }, b.id);
  };
  const download = (route: string) => {
    const t = XT.find((x) => x[1] === route) ?? XT[0];
    const go2 = () => dlTable(t[0], (d) => hintR.current(d ? 'Downloaded again' : "Couldn't read this table"));
    if (D.current.route === t[1]) go2(); else { go(t[1]); window.setTimeout(go2, 900); }
  };
  const feedback = (mid: string, bid: string, v: 'up' | 'down' | null) => patchBlock(mid, bid, { feedback: v } as Partial<Block>);

  /* ---------------- open / close / new chat */
  const [peekGone, setPeekGone] = useState(false);
  function openTia() {
    if (D.current.finder) return;
    if (!openR.current) { setOpen(true); void loadTiaKit().catch(() => undefined); }
    setPeek(null); setPeekGone(true);
    window.setTimeout(() => composer.current?.focus(), 100);
  }
  function closeTia() {
    if (!openR.current) return;
    setOpen(false);
    setSheetQ(null);
    stop(true); releaseTiaEngine(); setLiveId(null); endCap(true); if (drec.current) dictEnd(); try { speechSynthesis.cancel(); } catch { /* none */ }
    (document.querySelector('[data-act=askTia]') as HTMLElement | null)?.focus();
  }
  const newChat = () => { setSheetQ(null); stop(true); setMsgs(() => []); setLiveId(null); setView('empty'); };
  const toggle = () => (openR.current ? closeTia() : openTia());

  /* ---------------- "Hey Tia" + dictation */
  const SRC = getSR();
  const rec = useRef<SR | null>(null);
  const wakeFrom = useRef(0), curFull = useRef(''), lastCmd = useRef(''), silT = useRef(0), restarts = useRef<number[]>([]), fake = useRef(false);
  const drec = useRef<SR | null>(null);
  const dStream = useRef<MediaStream | null>(null), dAc = useRef<AudioContext | null>(null), dRaf = useRef(0);
  const stopRec = () => { const r = rec.current; rec.current = null; if (r) { r.onend = r.onerror = r.onresult = null; try { r.abort(); } catch { /* idle */ } } };
  function endCap(cancelIt?: boolean) {
    window.clearTimeout(silT.current);
    if (mode.current !== 'cap') return;
    mode.current = 'wake'; wakeFrom.current = curFull.current.length;
    const cmd = lastCmd.current; lastCmd.current = '';
    setDraft('');
    if (cancelIt || !cmd) { voiceTurn.current = false; glow.off(); return; }
    glow.on('reply'); runR.current(cmd);
    window.setTimeout(() => { if (!busyR.current && mode.current !== 'cap') { voiceTurn.current = false; glow.off(); } }, 1500);
  }
  const awake = () => {
    if (busyR.current) stop();
    voiceTurn.current = true;
    if (!openR.current) openTia(); else if (viewR.current === 'history') setView(msgsR.current.length ? 'chat' : 'empty');
    try { speechSynthesis.cancel(); } catch { /* none */ }
    glow.on('listen');
  };
  const feed = () => {
    if (mode.current === 'wake') {
      const m = WAKE.exec(curFull.current.slice(wakeFrom.current));
      if (!m) return;
      mode.current = 'cap'; capStart.current = wakeFrom.current + m.index + m[0].length; lastCmd.current = ''; awake();
    }
    if (mode.current === 'cap') {
      const m = WAKE.exec(curFull.current.slice(wakeFrom.current));
      if (m) capStart.current = wakeFrom.current + m.index + m[0].length;
      lastCmd.current = curFull.current.slice(capStart.current).trim();
      setDraft(lastCmd.current);
      window.clearTimeout(silT.current);
      silT.current = window.setTimeout(() => endCap(), lastCmd.current ? 1400 : 7000);
    }
  };
  const capStart = useRef(0);
  const listen = () => {
    if (!SRC || rec.current || !micR.current) return;
    const r = new SRC();
    r.continuous = true; r.interimResults = true; r.lang = 'en-US';
    r.onresult = (e) => { curFull.current = [...Array.from(e.results)].map((x) => x[0].transcript).join(' ').replace(/\s+/g, ' ').trim(); glow.pulse(0.6); feed(); };
    r.onerror = (e) => {
      if (e.error === 'network') toast('Voice needs an internet connection to Google speech');
      else if (e.error === 'audio-capture') toast('No microphone found');
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { setMicS(false); stopRec(); glow.untap(); endCap(true); glow.off(); toast('Microphone is blocked. Allow it in the browser to use “Hey Tia”'); }
    };
    r.onend = () => {
      rec.current = null; wakeFrom.current = 0;
      if (mode.current === 'cap') { capStart.current = 0; endCap(); }
      if (!micR.current) return;
      const now = Date.now(); restarts.current = restarts.current.filter((t) => now - t < 5000); restarts.current.push(now);
      if (restarts.current.length > 6) { setMicS(false); glow.untap(); toast('Voice stopped — click the mic to turn it back on'); return; }
      window.setTimeout(listen, 300);
    };
    try { r.start(); rec.current = r; } catch { /* already started */ }
  };
  /** The "I'm listening" tip: the first time voice is on and Tia is open; it waits when she is closed. */
  const heyTip = () => {
    let seen = false; try { seen = localStorage.getItem('tiaHeyTip2') === '1'; } catch { /* storage blocked */ }
    if (seen) return;
    if (!openR.current) { tipPend.current = true; return; }
    tipPend.current = false;
    const mb = document.getElementById('tiaHMenu'), pan = document.getElementById('tiaPan');
    const ax = mb && pan ? Math.max(14, pan.getBoundingClientRect().right - mb.getBoundingClientRect().right + mb.getBoundingClientRect().width / 2 - 5) : 28;
    setTip(ax);
    window.setTimeout(() => setTip(null), 15000);
  };
  const dismissTip = () => { setTip(null); try { localStorage.setItem('tiaHeyTip2', '1'); } catch { /* storage blocked */ } };
  const setMic = (on: boolean, quiet?: boolean) => {
    if (on && !SRC && !fake.current) { toast('Voice commands need Chrome or Edge'); return; }
    setMicS(on);
    if (on) { void glow.tap(); listen(); } else { stopRec(); glow.untap(); endCap(true); glow.off(); }
    if (on && !quiet) { glow.on('listen'); window.setTimeout(() => { if (mode.current !== 'cap' && !voiceTurn.current) glow.off(); }, 1600); }
    if (on && !quiet) heyTip();
    try { localStorage.setItem('tiaMic', on ? '1' : ''); } catch { /* storage blocked */ }
    if (!quiet) { if (openR.current) hintR.current(on ? 'Listening for “Hey Tia”' : 'Voice commands are off'); else toast(on ? 'Listening for “Hey Tia”' : 'Voice commands are off'); }
  };
  async function dictStart() {
    if (!SRC) { toast('Speaking to Tia needs Chrome or Edge'); composer.current?.nudge(); return; }
    if (rec.current) stopRec();
    const base = draftR.current ? `${draftR.current.trim()} ` : '';
    const r = new SRC(); r.lang = 'en-US'; r.interimResults = true; r.continuous = false;
    r.onresult = (e) => setDraft(base + [...Array.from(e.results)].map((x) => x[0].transcript).join(''));
    r.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') toast('Microphone is blocked. Allow it in the browser to speak to Tia'); };
    r.onend = () => dictEnd();
    try { r.start(); drec.current = r; } catch { return; }
    setRecording(true); sfx('micOn'); glow.on('listen'); composer.current?.focus();
    try {
      dStream.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      dAc.current = new AC();
      const an = dAc.current.createAnalyser(); an.fftSize = 64;
      dAc.current.createMediaStreamSource(dStream.current).connect(an);
      const buf = new Uint8Array(an.frequencyBinCount);
      const loop = () => { if (!drec.current) return; an.getByteFrequencyData(buf); composer.current?.setLevels(Array.from({ length: 18 }, (_, i) => buf[(i + 2) % buf.length] / 255)); glow.pulse(Math.min(1, buf[4] / 180)); dRaf.current = requestAnimationFrame(loop); };
      loop();
    } catch {
      let t = 0;
      const fakeLoop = () => { if (!drec.current) return; t += 0.18; composer.current?.setLevels(Array.from({ length: 18 }, (_, i) => 0.25 + 0.25 * Math.sin(t + i * 0.7) + 0.2 * Math.random())); dRaf.current = window.setTimeout(fakeLoop, 90); };
      fakeLoop();
    }
  }
  function dictEnd() {
    if (!drec.current) return;
    const r = drec.current; drec.current = null;
    try { r.stop(); } catch { /* idle */ }
    cancelAnimationFrame(dRaf.current); window.clearTimeout(dRaf.current);
    try { dStream.current?.getTracks().forEach((t) => t.stop()); void dAc.current?.close(); } catch { /* closed */ }
    dStream.current = dAc.current = null;
    setRecording(false); sfx('micOff');
    if (mode.current !== 'cap' && !voiceTurn.current) glow.off();
    if (micR.current) window.setTimeout(listen, 300);
    composer.current?.focus();
  }
  const draftR = useRef(draft); draftR.current = draft;

  /* ---------------- attached files (prototype v1.11 `FQ`): each one uploads, then they are read together */
  const patchFile = (id: number, patch: Partial<QFile>) => setFq(fqR.current.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const fUp = (id: number) => {
    const x = fqR.current.find((y) => y.id === id); if (!x || x.st !== 'up') return;
    const p = Math.min(100, x.p + 17);
    if (!x.nofail && /fail|error/i.test(x.f.name) && p >= 51) { patchFile(id, { p, st: 'fail', err: 'Upload failed — check your connection and try again' }); return; }
    if (p >= 100) { patchFile(id, { p, st: 'ok' }); return; }
    patchFile(id, { p });
    fileT.current[id] = window.setTimeout(() => fUp(id), 200);
  };
  const addFiles = (list: File[]) => {
    let over = 0;
    const add: QFile[] = [];
    list.forEach((f) => {
      const all = [...fqR.current, ...add];
      if (all.length >= placements.FILE_MAX) { over += 1; return; }
      if (all.some((x) => x.f.name === f.name && x.f.size === f.size)) return;
      fqN.current += 1;
      const x: QFile = { id: fqN.current, f, p: 0, st: 'up' };
      if (!placements.isPdf(f) && !placements.isSheet(f)) { x.st = 'bad'; x.err = /\.xls$/i.test(f.name) ? 'Old Excel format — save it as .xlsx and attach it again' : 'Only PDF, Excel (.xlsx) or CSV files'; }
      else if (f.size > placements.PDF_MAX) { x.st = 'bad'; x.err = `Too large (${placements.fsz(f.size)}) — the limit is 20 MB`; }
      else if (!f.size) { x.st = 'bad'; x.err = 'This file is empty'; }
      add.push(x);
    });
    setFq([...fqR.current, ...add]);
    add.filter((x) => x.st === 'up').forEach((x) => { fileT.current[x.id] = window.setTimeout(() => fUp(x.id), 180); });
    if (over) toast(`You can attach up to ${placements.FILE_MAX} files at a time`);
    window.requestAnimationFrame(() => document.querySelector('#tiaFileBox .tx-fql')?.scrollTo(0, 1e5));
  };
  const pickFiles = () => fileIn.current?.click();
  const dropFile = (id: number) => { window.clearTimeout(fileT.current[id]); setFq(fqR.current.filter((x) => x.id !== id)); };
  const clearFiles = () => { fqR.current.forEach((x) => window.clearTimeout(fileT.current[x.id])); setFq([]); };
  const sendFile = (v: string) => {
    const files = fqR.current.filter((x) => x.st === 'ok').map((x) => x.f);
    clearFiles();
    if (!openR.current) openTia();
    addUser(v, files.map((f) => ({ name: f.name, size: placements.fsz(f.size), sheet: placements.isSheet(f) })));
    bulkRead(files, v);
  };

  /* ---------------- reading the files and saving (prototype `bulkRead … bkDone`) */
  const until = <T,>(p: Promise<T>, ok: (r: T) => void, no: () => void) => {
    let st = 0, r: T;
    p.then((x) => { r = x; st = 1; }, () => { st = 2; });
    const t = () => { if (st === 1) ok(r); else if (st === 2) no(); else later(t, 120); };
    t();
  };
  const failMsg = (mid: string, title: string, sub: string, name: string, meta: string) => {
    setErrPulse(true); later(() => setErrPulse(false), 3000);
    result(mid, { tone: 'err', kind: 'file', title, sub, name, meta, icon: 'file', retry: 'Read the files again' });
    setBusy(null);
  };
  /* the lists the duplicate check reads */
  const loadParticipants = async () => {
    const out: { name: string; email: string; phone: string }[] = [];
    for (const p of D.current.exPrograms) {
      const res = `ce-all-participants__${slugOf(p)}` as ResourceKey;
      try {
        const f = (qc.getQueryData(resourceKey(res)) ?? await qc.fetchQuery({ queryKey: resourceKey(res), queryFn: () => api.get(res) })) as Fix;
        const col = (l: string) => f.cols.findIndex((c) => c.label === l);
        const [n, e, ph] = [col('Participant'), col('Email'), col('Phone Number')];
        f.rows.forEach((r) => out.push({ name: String(r.cells[n]?.a ?? ''), email: String(r.cells[e]?.v ?? ''), phone: String(r.cells[ph]?.v ?? '') }));
      } catch { /* a program without a table has no participants */ }
    }
    pax.current = out;
  };
  const bulkRead = (files: File[], text: string) => {
    lastSend.current = { files, text };
    const n = files.length;
    const job = Promise.all([placements.readFiles(files, text), loadParticipants()]).then((x) => x[0]);
    job.catch(() => undefined);
    const isSheet = placements.isSheet, BD = placements.BD;
    respond([n > 1 ? `Reading ${n} files` : 'Reading the file', files.every(isSheet) ? 'Matching the columns' : 'Finding the details', 'Checking for duplicates'], (m) => until(job, (o: any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
      if (!o.sheets.length && !o.pdfs.length) { stream(m, [`I couldn't read ${n > 1 ? 'these files' : 'this file'}.`], () => failMsg(m, `Couldn't read the ${n > 1 ? 'files' : 'file'}`, 'Nothing was added.', o.bad[0], 'The file may be damaged. Save it again and retry.')); return; }
      const kinds: string[] = [...new Set<string>([...(o.pdfs.length ? ['placement'] : []), ...o.sheets.map((s: unknown) => placements.kindOf(s, text) as string)])];
      if (kinds.includes('person') && (kinds.includes('lead') || kinds.includes('participant'))) kinds.splice(kinds.indexOf('person'), 1);
      if (kinds.filter(Boolean).length > 1) { stream(m, [`These files hold different records (${kinds.filter(Boolean).map((k) => BD[k]?.many || 'people').join(' and ')}). Send one kind at a time, so you can review each list on its own.`], () => finish(m, null, ['Import from files'])); return; }
      if (o.pdfs.length && !o.sheets.length && !/placement/i.test(text) && wantKind.current !== 'placement' && !o.pdfs.some((p: { n: number }) => p.n > 1)) {
        stream(m, ['Got ', ...(n > 1 ? [{ b: `${n} files` }] : [{ b: files[0].name }, ` (${placements.fsz(files[0].size)})`]), `, but I don't see placement details in ${n > 1 ? 'them' : 'it'}. Tell me what you'd like me to do.`], () => finish(m, null, ['Add placements from these files', 'Summary for today'])); return;
      }
      if (o.pdfs.length && o.sheets.length) { stream(m, [`PDFs and sheets have different reviews. Send the PDFs and the ${o.sheets.length > 1 ? 'sheets' : 'sheet'} separately.`], () => finish(m, null, ['Import placements'])); return; }
      const kind = kinds.find((k) => k && k !== 'person');
      if (!kind) {
        setBusy(null);
        stream(m, ['I read ', { b: placements.srcLab({ files }) }, '. One question before I show you the list.'], () => {
          setBusy(null); engS(ENG.asking); finish(m, null, null);
          setSheetQ({
            questions: [{ q: 'What should I add from this sheet?', opts: ['Leads', 'Participants', 'Placements'] }],
            onDone: (a) => { const k = /partic/i.test(a[0]) ? 'participant' : /place/i.test(a[0]) ? 'placement' : 'lead'; respond(['Matching the columns', 'Checking for duplicates'], (m2) => bulkBuild(m2, o, k)); },
            onCancel: () => respond(['Reading your message'], (m2) => stream(m2, ['No problem — nothing was added.'], () => finish(m2, null, ['Read the files again'])), 'asking'),
          });
        });
        return;
      }
      bulkBuild(m, o, kind);
    }, () => stream(m, ["I couldn't open the PDF reader."], () => failMsg(m, "Couldn't read the files", 'Nothing was added.', placements.srcLab({ files }), 'Check your connection and try again.'))));
  };
  const bulkBuild = (m: string, o: any, kind: string) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    wantKind.current = '';
    const b = o.sheets.length ? placements.sheetBatch(o.sheets, kind) : placements.pdfBatch(o.pdfs);
    b.bad = o.bad;
    const d = placements.BD[kind];
    if (!b.rows.length) {
      stream(m, [{ b: placements.srcLab(b) }, ' has no rows under its header.'], () => { addBlock(m, { id: uid('b'), t: 'nil', title: 'No rows found', text: `Add one ${d.one} per row, then attach the file again.`, icon: d.ic }); finish(m, null, ['Import from files']); });
      return;
    }
    const pf = d.fields().find((f: { k: string }) => f.k === 'prog'), miss = b.rows.filter((r: any) => !r.v.prog && !r.note.prog).length; // eslint-disable-line @typescript-eslint/no-explicit-any
    if (pf.req && miss && (b.sheet || !b.pdf)) {
      stream(m, ['I found ', { b: placements.plu(d, b.rows.length) }, `, but ${miss === b.rows.length ? (miss > 1 ? 'none of them names' : "it doesn't name") : `${miss} ${miss > 1 ? "don't" : "doesn't"} name`} a program.`], () => {
        setBusy(null); finish(m, null, null);
        setSheetQ({
          questions: [{ q: miss > 1 ? `Which program are these ${miss} ${d.many} for?` : `Which program is this ${d.one} for?`, opts: pf.opts().slice(0, 4) }],
          onDone: (a) => { b.rows.forEach((r: any) => { if (!r.v.prog && !r.note.prog) placements.putV(kind, r, 'prog', a[0]); }); respond(['Preparing the review'], (m2) => bulkCard(m2, b)); }, // eslint-disable-line @typescript-eslint/no-explicit-any
          onCancel: () => respond(['Preparing the review'], (m2) => bulkCard(m2, b)),
        });
      });
      return;
    }
    bulkCard(m, b);
  };
  const bulkWait = (mid: string, id: string, title: string, icon: string) => {
    const p = title.split(' — ');
    addBlock(mid, { id: uid('b'), t: 'confirm', kind: 'bulk', bulk: id, title: p[0], name: p.slice(1).join(' — '), icon, fields: [], saving: false, rev: 0 });
    window.setTimeout(() => setTiaLookAt(document.querySelector<HTMLElement>('.tia .tx-conf .tx-glow'), true), 60);
    setBusy(null); engS('waiting');
  };
  const bulkCard = (m: string, b: any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    placements.checkAll(b);
    const id = placements.register(b), d = placements.BD[b.kind], c = placements.cnt(b), x: string[] = [];
    if (c.fix) x.push(`${c.fix} ${c.fix > 1 ? 'need' : 'needs'} fixing`); if (c.chk) x.push(`${c.chk} ${c.chk > 1 ? 'have' : 'has'} values to check`); if (c.dup) x.push(`${c.dup} ${c.dup > 1 ? 'look' : 'looks'} like ${c.dup > 1 ? 'duplicates' : 'a duplicate'}`);
    const fields = Object.keys(b.rows[0].err).length;
    const text: Rich = b.pdf && !b.sheet && c.all > 1
      ? ['I found ', { b: placements.plu(d, c.all) }, ' in ', ...(b.files.length > 1 ? [`${b.files.length} files`] : [{ b: b.files[0].name as string }]), '. Go through them one by one and fill what is missing. Nothing is added until you submit.']
      : ['I found ', { b: placements.plu(d, c.all) }, `. ${x.length ? (c.all === 1 ? (c.fix ? `${fields > 1 ? `${fields} fields need` : 'One field needs'} you before I can add it.` : c.chk ? 'A few values are worth a look first.' : 'It looks like a duplicate.') : `${c.ready ? `${c.ready} ${c.ready === 1 ? 'is' : 'are'} ready, ` : ''}${x.length > 1 ? `${x.slice(0, -1).join(', ')} and ${x[x.length - 1]}` : x[0]}.`) : c.all > 1 ? 'All of them are ready.' : 'It is ready.'} Nothing is added until you confirm.`];
    stream(m, text, () => bulkWait(m, id, `Add ${d.many} — ${placements.srcLab(b)}`, d.ic));
  };
  /** The confirm card of a batch, wherever it is in the chat. */
  const bulkBlock = (id: string) => {
    for (const m of msgsR.current) if (m.role === 'tia') { const b = m.blocks.find((x) => x.t === 'confirm' && x.bulk === id); if (b) return { mid: m.id, b: b as Extract<Block, { t: 'confirm' }> }; }
    return null;
  };
  const redrawBulk = (id: string) => { const x = bulkBlock(id); if (x) patchBlock(x.mid, x.b.id, { rev: (x.b.rev ?? 0) + 1 } as Partial<Block>); };
  const addLead = (v: Record<string, string>) => {
    const i = D.current.leads.length;
    const l = {
      id: `LT${Date.now().toString(36)}${i}`, name: v.n, code: `#${9847253 + 37 * i}`, email: v.e, assigned: '', status: '', rank: '', dup: false, archived: false, prog: v.prog ? [v.prog] : [], labels: [], progs: [], src: '', created: today(), upd: '0', ln: 0, mn: 0, ref: '', si: null, lnLatest: null,
      f: { eng: '', uni: '', age: '', phone: parsePhone(v.p ?? '') ?? ['', ''], wa: null, screen: '', gender: '', partner: '' },
    } as unknown as LeadRow;
    D.current.leads = [l, ...D.current.leads];
    writeLeads((r) => [l, ...r]);
    return () => writeLeads((r) => r.filter((x) => x.id !== l.id));
  };
  /** Prototype `bkSave`: one record per row, newest first, then the list opens with the new rows flashing. */
  const bkSave = async (b: any, rows: any[]) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    const u: (() => void)[] = [];
    for (const r of [...rows].reverse()) {
      if (b.kind === 'lead') u.push(addLead(r.v));
      else if (b.kind === 'participant') { const x = await addRow(`ce-all-participants__${slugOf(r.v.prog)}`, (f) => participantRow(f, { ...r.v }, f.rows.length)); if (x) { u.push(x.undo); setCeProgram(r.v.prog); } }
      else u.push(await createPlacement(r.v));
      r.saved = true;
    }
    if (b.kind === 'lead') { setStatusFilter(null); setLeadsTable({ selection: [] }); }
    openAfterSave(placements.BD[b.kind].go, rows.length);
    window.setTimeout(() => touch(tableCard() ?? pageCard()), 700);
    return () => { u.reverse().forEach((f) => f()); rows.forEach((r) => { r.saved = false; }); };
  };
  const confirmBulk = (mid: string, blk: Extract<Block, { t: 'confirm' }>) => {
    const b = placements.BK[blk.bulk!]; if (!b) return;
    placements.checkAll(b);
    const all = b.rows.filter((r: { inc: boolean }) => r.inc);
    /* the card is drawn before the review opens, as in the prototype */
    if (!all.length || (b.pdf && b.rows.length > 1 && !b.sub)) { flushSync(() => redrawBulk(b.id)); placements.open(b); return; }
    b.sub = false;
    /* a file name with "partial" shows the state where the last row is not saved */
    const lost = all.length > 1 && b.files.some((f: File) => /partial/i.test(f.name)) && !b.retried ? all.slice(-1) : [];
    b.retried = true;
    doing(mid, blk.id, () => bkDone(mid, blk.id, b, all.filter((r: unknown) => !lost.includes(r)), lost));
  };
  const bkDone = async (mid: string, bid: string, b: any, rows: any[], lost: any[]) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    const d = placements.BD[b.kind], undoFn = await bkSave(b, rows), n = rows.length;
    let sub = `All set — ${({ placement: 'open for applications.', lead: 'they are in your list.', participant: 'the invitations are on their way.' } as Record<string, string>)[b.kind]}`;
    if (b.kind === 'lead' && n === 1) sub = 'All set — it is in your list.';
    const left = b.rows.filter((r: any) => !r.saved && !lost.includes(r)); // eslint-disable-line @typescript-eslint/no-explicit-any
    const base: ResultData = { tone: 'ok', kind: 'bulk', title: `${placements.plu(d, n)} added`, sub, name: n === 1 ? d.name(rows[0].v) : d.ttl, meta: b.manual ? d.meta(rows[0].v) : `From ${placements.srcLab(b)}`, icon: d.ic };
    undos.current.set(bid, { fn: undoFn, base });
    result(mid, { ...base, chips: (b.manual ? [rows[0].v.prog] : n > 1 ? [...rows.slice(0, 3).map((r) => d.name(r.v)), n > 3 ? `+${n - 3} more` : ''] : [d.meta(rows[0].v)]).filter(Boolean), open: { k: 'go', path: d.go }, undoable: true, burst: true }, bid);
    if (lost.length) addBlock(mid, { id: uid('b'), t: 'lost', bulk: b.id, count: placements.plu(d, lost.length), one: lost.length === 1, names: lost.map((r) => d.name(r.v)) });
    if (left.length) addBlock(mid, { id: uid('b'), t: 'left', bulk: b.id, count: placements.plu(d, left.length), many: left.length > 1, pdf: !!b.pdf });
    lostRows.current[b.id] = lost;
    mapMsg(mid, (m) => ({ ...m, blocks: m.blocks.filter((x) => x.t !== 'tools') }));
    finish(mid, null, null);
  };
  const retryLost = (mid: string, bid: string) => {
    const blk = (msgsR.current.find((m) => m.id === mid) as TiaMsg | undefined)?.blocks.find((x) => x.id === bid);
    if (!blk || blk.t !== 'lost') return;
    const b = placements.BK[blk.bulk];
    setBusy('doing'); later(() => { setBusy(null); void bkDone(mid, bid, b, lostRows.current[blk.bulk] ?? [], []); }, 900);
  };
  const finishLeft = (mid: string, bid: string) => {
    const blk = (msgsR.current.find((m) => m.id === mid) as TiaMsg | undefined)?.blocks.find((x) => x.id === bid);
    if (!blk || blk.t !== 'left') return;
    const b = placements.BK[blk.bulk];
    const G = b.groups.map((g: any) => { const n = { ...g, rows: g.rows.filter((r: any) => !r.saved) }; n.rows.forEach((r: any) => { r.g = n; }); return n; }).filter((g: any) => g.rows.length); // eslint-disable-line @typescript-eslint/no-explicit-any
    const rows = G.flatMap((g: any) => g.rows); // eslint-disable-line @typescript-eslint/no-explicit-any
    if (!rows.length || busyR.current) return;
    replaceBlock(mid, bid, null);
    if (rows.length === 1) rows[0].out = false;
    respond(['Preparing the review'], (m) => bulkCard(m, { ...b, groups: G, rows, files: G.map((g: any) => g.f), bad: [], id: '', at: null, sub: false, retried: true })); // eslint-disable-line @typescript-eslint/no-explicit-any
  };
  const template = (kind: string) => {
    const d = placements.BD[kind];
    dlFile(`${d.ttl}_template.xlsx`, xlsxBlob({ cols: d.fields().map((f: { l: string }) => f.l.replace(' (optional)', '')), rows: [], flt: [] }, d.ttl));
    hintR.current('Template downloaded');
  };
  const downloadLeft = (bulk: string) => {
    const b = placements.BK[bulk], d = placements.BD[b.kind], fs = d.fields();
    dlFile(`${d.ttl}_left_out.xlsx`, xlsxBlob({
      cols: [...fs.map((f: { l: string }) => f.l.replace(' (optional)', '')), 'Reason'],
      rows: b.rows.filter((r: { saved?: boolean }) => !r.saved).map((r: any) => [...fs.map((f: { k: string }) => placements.vTxt(r.v[f.k])), Object.entries(r.err).map(([k, x]) => `${(fs.find((f: { k: string }) => f.k === k) || placements.PLF.find((f: { k: string }) => f.k === k)).l}: ${x}`).join('; ') || r.dup || (r.pdf && !r.out ? 'Not reviewed' : 'Left out by you')]), // eslint-disable-line @typescript-eslint/no-explicit-any
      flt: [],
    }, d.ttl));
    hintR.current('Downloaded');
  };
  /* what the placement engine reads from the chat */
  bindPlacements({
    qc, api, go: (p) => go(p),
    programs: () => D.current.progs,
    leads: () => D.current.leads.map((l) => ({ name: l.name, email: l.email, phone: phoneOf(l) })),
    participants: () => pax.current,
    participantFields: () => [
      { k: 'fn', l: 'First name', t: 'text', req: 1 }, { k: 'ln', l: 'Last name', t: 'text', req: 1 }, { k: 'e', l: 'Email', t: 'email', req: 1 },
      { k: 'p', l: 'Phone Number', t: 'text', ph: '+20 10 0000 0000' }, { k: 'prog', l: 'Program', t: 'dd', req: 1, opts: () => D.current.exPrograms },
    ],
    wantKind: () => wantKind.current,
    hint: (m) => hintR.current(m),
    chatOpen: () => openR.current,
    changed: (b) => redrawBulk(b.id),
    sfx: (k) => sfx(k),
    confirm: (b) => { const x = bulkBlock(b.id); if (x && !x.b.saving) confirmBulk(x.mid, x.b); },
  });

  /* the composer's send: typed "Hey Tia, <command>" behaves like the voice command */
  const onSend = (v: string) => {
    if (fqR.current.some((x) => x.st === 'up')) { toast('Wait for the upload to finish'); return; }
    if (fqR.current.some((x) => x.st === 'ok')) { sendFile(v); return; }
    const w = /^(?:hey|hi|ok|okay)[\s,.!:;-]*tia\b[\s,.!:;-]*/i.exec(v);
    if (w) {
      const cmd = v.slice(w[0].length).trim();
      voiceTurn.current = true; glow.on(cmd ? 'reply' : 'listen');
      if (cmd) { run(cmd); window.setTimeout(() => { if (!busyR.current && mode.current !== 'cap') { voiceTurn.current = false; glow.off(); } }, 1500); }
      else { hintR.current('Listening…'); window.setTimeout(() => { voiceTurn.current = false; glow.off(); }, 2200); }
      return;
    }
    run(v);
  };

  /* ---------------- effects */
  useLayoutEffect(() => { const b = bodyRef.current; if (b) b.scrollTop = b.scrollHeight; }, [msgs, view, open, sheetQ]);
  useEffect(() => { if (open && view === 'empty') { const t = window.setTimeout(() => speak('Hey, how can I help you today?'), 300); return () => window.clearTimeout(t); } return undefined; }, [open, view]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (view !== 'settings') setMicSw(mic); }, [view, mic]);
  /* the "I'm listening" tip waits for Tia to open */
  useEffect(() => { if (open && tipPend.current && micR.current) { const t = window.setTimeout(heyTip, 600); return () => window.clearTimeout(t); } return undefined; }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!open) setTip(null); }, [open]);
  /* Ctrl/⌘ + J opens Ask Tia (⌘K stays search); Esc closes it */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (D.current.finder) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') { e.preventDefault(); if (!openR.current) openTia(); else composer.current?.focus(); }
      if (e.key === 'Escape' && openR.current && !sheetR.current && !document.querySelector('.popover') && !document.querySelector('[role=dialog],.overlay,#tiaM') && !e.defaultPrevented) {
        const a = document.activeElement; const col = document.getElementById('tia');
        if ((col && a && col.contains(a)) || a === document.body) closeTia();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  /* the daily peek: once a day, 2.5 s after the data is in, only when something is overdue */
  useEffect(() => {
    if (!leadsQ.data || peekGone) return undefined;
    const t = window.setTimeout(() => {
      if (openR.current || D.current.finder || /^(sa\/)?(create|core)/.test(D.current.route)) return;
      let shown = false; try { shown = localStorage.getItem('tiaPeek') === today(); } catch { /* storage blocked */ }
      const n = overdueList(D.current.leads).length;
      if (shown || !n) return;
      void loadTiaKit().catch(() => undefined);
      setPeek(n);
    }, 2500);
    return () => window.clearTimeout(t);
  }, [!!leadsQ.data, peekGone]); // eslint-disable-line react-hooks/exhaustive-deps
  const dismissPeek = () => { try { localStorage.setItem('tiaPeek', today()); } catch { /* storage blocked */ } setPeek(null); setPeekGone(true); };
  /* "Hey Tia" listens from page load (default on): at once when the browser already allows the microphone, after the first click or key press when it will ask */
  useEffect(() => {
    if (!SRC) return undefined;
    try { if (localStorage.getItem('tiaMic') !== '' && localStorage.getItem('tiaHeyTip2') !== '1') tipPend.current = true; } catch { /* none */ }
    let off: (() => void) | undefined;
    try {
      if (localStorage.getItem('tiaMic') !== '' && navigator.permissions) {
        const start = () => { if (!micR.current) setMic(true, true); };
        void navigator.permissions.query({ name: 'microphone' as PermissionName }).then((p) => {
          if (p.state === 'granted') start();
          else if (p.state === 'prompt') {
            const once = () => { window.removeEventListener('pointerdown', once, true); window.removeEventListener('keydown', once, true); start(); };
            window.addEventListener('pointerdown', once, true); window.addEventListener('keydown', once, true);
            off = () => { window.removeEventListener('pointerdown', once, true); window.removeEventListener('keydown', once, true); };
          }
        }).catch(() => undefined);
      }
    } catch { /* none */ }
    return () => off?.();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  /* test hook (prototype `window.__TIA`) */
  useEffect(() => {
    (window as unknown as { __TIA?: unknown }).__TIA = { heard: () => curFull.current, open: openTia, close: closeTia, run: (t: string) => runR.current(t), hear: (t: string) => { fake.current = true; if (!micR.current) setMic(true, true); curFull.current = `${curFull.current} ${t}`.trim(); glow.pulse(0.8); feed(); }, width: () => wPref };
  });

  /* selection pill position */
  const [pillPos, setPillPos] = useState<{ left: number; bottom: number } | null>(null);
  useEffect(() => {
    const place = () => {
      const pg = document.getElementById('page'); if (!pg) { setPillPos(null); return; }
      const r = pg.getBoundingClientRect(); const bb = document.getElementById('bulkbar');
      setPillPos({ left: r.left + r.width / 2, bottom: bb ? window.innerHeight - bb.getBoundingClientRect().top + 12 : 24 });
    };
    const raf = requestAnimationFrame(place);
    window.addEventListener('resize', place);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', place); };
  }, [sel, open, wPref, route]);

  /* ---------------- actions for messages */
  const A: MessageActions = { act, run, submitForm, validateForm, confirm, cancel, undo, download, feedback, sound: sfx, total: (v) => FL.invoice.total!(trimmed(v), flowCtx()), pickFiles, template, retryLost, finishLeft, downloadLeft };
  const onWidthChange = (w: number, persist: boolean) => { setWPref(w); if (persist) { try { if (w === TIA_DEFAULT_WIDTH) localStorage.removeItem('tiaW'); else localStorage.setItem('tiaW', String(w)); } catch { /* storage blocked */ } } };
  const ui = useMemo<TiaUi>(() => ({ hint: (t) => hintR.current(t), sound: sfx, lookAt: setTiaLookAt }), []);

  /* ---------------- the column */
  const ctxText = person ? `${person.name} · ${person.code}` : sub ? `Submission · ${sub.app?.id ?? sub.code} · ${sub.name}` : sel ? `${sel} selected lead${sel > 1 ? 's' : ''}` : '';
  const dropCtx = () => { if (person) go('leads'); else if (sub) go('all-participants'); else setLeadsTable({ selection: [] }); };
  const isSheet = SHEET_VIEWS.includes(view);
  const back = () => {
    const v = viewR.current;
    setKbEd(-1);
    if (v === 'kb') setView(msgsR.current.length ? 'chat' : 'empty');
    else if (v === 'settings') setView('history');
    else if (v === 'history') setView(msgsR.current.length ? 'chat' : 'empty');
    else setView('kb');
  };
  const kb = kbs[kbCur];
  const headerView = view === 'empty' || view === 'chat' ? 'chat' : view === 'history' ? 'history' : view === 'kb' ? 'kb' : view === 'kbnew' ? 'kbnew' : 'sheet';
  const headerTitle = view === 'settings' ? 'Settings' : view === 'kbd' ? kb?.name || 'Knowledge Base' : undefined;
  const flipSetting = (id: 'mic' | 'voice' | 'snd') => {
    if (id === 'mic') { setMic(!micR.current); window.setTimeout(() => setMicSw(micR.current), 350); return; }
    if (id === 'voice') { const on = !voiceR.current; setVoice(on); try { speechSynthesis.cancel(); } catch { /* none */ } hintR.current(on ? 'Tia will read her replies aloud' : 'Voice is off'); return; }
    const on = !sndOn; setSndOn(on);
    try { localStorage.setItem('tiaSfx', on ? '' : '0'); } catch { /* storage blocked */ }
    if (on) sfx('tick');
    hintR.current(on ? 'Sound is on' : 'Sound is off');
  };
  const body: ReactNode = view === 'empty' ? <TiaEmptyState chips={chips} onChip={run} onChipHover={setTiaLookAt} listening={mic} />
    : view === 'chat' ? msgs.map((m) => <TiaMessageView key={m.id} msg={m} A={A} head3d={liveId === m.id} speaking={speakId === m.id} />)
      : view === 'history' ? <TiaHistoryView chats={CHATS} onSettings={() => setView('settings')} onKnowledgeBase={() => setView('kb')} onNewChat={newChat} onOpenChat={() => setView(msgs.length ? 'chat' : 'empty')} />
        : view === 'settings' ? <TiaSettingsView items={[
          { id: 'tiaSMic', label: '“Hey Tia” voice commands', hint: 'Say “Hey Tia” to open and ask', on: micSw, onToggle: () => flipSetting('mic') },
          { id: 'tiaSVoice', label: 'Read replies aloud', hint: 'Tia speaks her answers', on: voice, onToggle: () => flipSetting('voice') },
          { id: 'tiaSSnd', label: 'Sound effects', hint: 'Soft sounds for actions', on: sndOn, onToggle: () => flipSetting('snd') }]} />
          : view === 'kb' ? <TiaKnowledgeBase bases={kbs} onAdd={() => { setKbEd(-1); setView('kbnew'); }} onOpen={(i) => { setKbCur(i); setView('kbd'); }} onEdit={(i) => { setKbEd(i); setKbCur(i); setView('kbnew'); }} onDelete={(i) => setKbs((a) => a.filter((_, k) => k !== i))} />
            : view === 'kbd' ? (kb ? <TiaKnowledgeBaseDetail kb={kb} onChange={(n) => setKbs((a) => a.map((x, i) => (i === kbCur ? n : x)))} /> : null)
              : <TiaNewKnowledgeBase kb={kbEd >= 0 ? kbs[kbEd] : undefined} onCancel={() => { const ed = kbEd >= 0; setKbEd(-1); setView(ed ? 'kbd' : 'kb'); }}
                onSubmit={({ name, desc, active }) => {
                  if (kbEd >= 0) { setKbs((a) => a.map((x, i) => (i === kbEd ? { ...x, name, desc, active } : x))); setKbEd(-1); setView('kbd'); hintR.current('Knowledge base updated'); return; }
                  setKbs((a) => [newKb(name, desc, active), ...a]); setKbCur(0); setView('kbd'); sfx('done'); hintR.current('Knowledge base created');
                }} />;
  /* prototype `fileDraw`: "N files · Remove all" above the list */
  const fileCard = fq.length ? (
    <>
      {fq.length > 1 ? <div className="tx-fqh"><span>{fq.length} files</span><button type="button" data-fclr="" onClick={clearFiles}>Remove all</button></div> : null}
      <div className="tx-fql">
        {fq.map((x) => <TiaFileCard key={x.id} name={x.f.name} state={x.st} progress={x.p} icon={placements.isSheet(x.f) ? 'task' : 'file'} message={x.st === 'up' ? `Uploading… ${x.p}%` : x.st === 'ok' ? placements.fsz(x.f.size) : x.err ?? ''}
          onRemove={() => dropFile(x.id)} onRetry={() => { patchFile(x.id, { st: 'up', p: 0, nofail: true }); fileT.current[x.id] = window.setTimeout(() => fUp(x.id), 200); }} />)}
      </div>
    </>
  ) : undefined;
  const column = (
    <TiaUiContext.Provider value={ui}>
      <AskTiaPanel
        width={wPref} onWidthChange={onWidthChange} busy={!!busy} phase={busy} bodyRef={bodyRef} hint={hint} error={errPulse}
        viewKey={view} sheet={isSheet} bodyClassName={view === 'kbd' ? 'kbdv' : undefined} onScrim={closeTia}
        glow={<TiaGlow ref={glowEl} on={glowS.on} fast={glowS.fast} work={!!busy} />}
        overlayContent={<>
          {tip !== null ? <TiaHeyTip arrowRight={tip} onDismiss={dismissTip} /> : null}
          <input ref={fileIn} id="tiaFile" type="file" multiple accept=".pdf,application/pdf,.xlsx,.csv,text/csv" hidden onChange={(e) => { addFiles([...(e.target.files ?? [])]); e.target.value = ''; composer.current?.focus(); }} />
        </>}
        header={<TiaHeader view={headerView} title={headerTitle} onHistory={() => setView('history')} onBack={back} onNewChat={newChat} onClose={closeTia} />}
        footer={isSheet ? null : <TiaComposer
          ref={composer} value={draft} onChange={setDraft} onSend={onSend} onStop={() => { stop(); }} busy={!!busy} recording={recording} hints={hints} commands={commands}
          onMic={() => (drec.current ? dictEnd() : void dictStart())} onAttach={pickFiles} onFocusBox={setTiaLookAt} onSound={sfx}
          file={fileCard} fileReady={!fq.some((x) => x.st === 'up') && fq.some((x) => x.st === 'ok')}
          sheet={sheetQ ? <TiaAskSheet questions={sheetQ.questions} onAnswer={(a) => { setMsgs((ms) => [...ms, { id: uid('u'), role: 'user', text: a }]); }}
            onDone={(ans) => { const q = sheetQ; setSheetQ(null); q.onDone(ans); }} onCancel={() => { const q = sheetQ; setSheetQ(null); q.onCancel(); }} /> : undefined}
          context={ctxText ? <TiaContextChip onDrop={dropCtx}>{ctxText}</TiaContextChip> : undefined} />}
      >
        {body}
      </AskTiaPanel>
    </TiaUiContext.Provider>
  );

  const sound = useSyncExternalStore(subscribeSfx, getSfxOn);
  const slots = useMemo<ShellSlots>(() => ({ sound, onSound: setSfxOn, ...(finder ? { onAskTia: () => window.dispatchEvent(new Event('finder-tia')) } : {
    aside: open ? column : null, onAskTia: toggle, onAskTiaHover: () => { void loadTiaKit().catch(() => undefined); }, askTiaOpen: open, askTiaListening: mic,
  }) }), [finder, open, mic, column, sound]); // eslint-disable-line react-hooks/exhaustive-deps
  const ctx = useMemo(() => ({ open, openTia, closeTia, run: (t: string) => runR.current(t) }), [open]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <TiaContext.Provider value={ctx}>
      <ShellSlotsProvider value={slots}>{children}</ShellSlotsProvider>
      {peek ? <TiaPeek count={peek} onDismiss={dismissPeek} onShow={() => { dismissPeek(); openTia(); runR.current('Overdue follow-ups'); }} /> : null}
      {!open && sel > 0 && pillPos && !finder ? <TiaSelectionPill count={sel} left={pillPos.left} bottom={pillPos.bottom} onAsk={() => { openTia(); newChat(); }} /> : null}
      {toastMsg ? <Toast message={toastMsg} open autoClose onClose={() => setToastMsg(null)} /> : null}
    </TiaContext.Provider>
  );
}
