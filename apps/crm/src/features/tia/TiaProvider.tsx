import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  AskTiaPanel, TiaComposer, TiaContextChip, TiaEmptyState, TiaGlow, TiaHeader, TiaHistoryView, TiaKnowledgeBase, TiaNewKnowledgeBase, TiaPeek, TiaSelectionPill,
  loadTiaKit, releaseTiaEngine, setTiaEngineState, setTiaLookAt, setTiaTalking, tiaSparks, useTiaHint, TIA_DEFAULT_WIDTH,
  type TiaComposerHandle, type TiaField, type TiaGlowHandle,
} from '@/components/organisms/AskTia';
import { ShellSlotsProvider, type ShellSlots } from '@/components/organisms/AppShell';
import { Toast } from '@/components/molecules/Toast';
import { resourceKey, useResource } from '@crm/data';
import { getSfxOn, setSfxOn, subscribeSfx } from '@crm/shared/sfx/sfx';
import { setLeadsTable, useLeadsTableState } from '@crm/shared/tia/leadsTable';
import {
  OWNERS, activeLeads, byStatus, dayAdd, daysLate, fmtDate, newSince, nextFollowUp, overdueList, ownerOf, parsePhone, phoneOf, plainOf, richTokens, today, EMAIL_RE, emailError,
  isoFromText, type FollowRow, type LeadRow, type Rich,
} from './data';
import { sfx } from './sfx';
import { TiaMessageView, type MessageActions } from './TiaMessages';
import type { Action, Block, BasedPart, Cell, ConfirmKind, DoneInfo, Msg, Phase, TiaMsg, View } from './types';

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

/** The person Tia is talking about on a lead profile: a lead, or the follow-up row's person. Fields a source does not have are `undefined`. */
interface Person { id: string; name: string; code: string; email: string; phone: string; status: string; assigned: string; created: string; prog: string[]; rank: string; age?: string; eng?: string; fromLead: boolean }

const touch = (el: Element | null | undefined) => { if (!el) return; el.classList.remove('tia-touch'); void (el as HTMLElement).offsetWidth; el.classList.add('tia-touch'); window.setTimeout(() => el.classList.remove('tia-touch'), 2700); };
const flashRows = (ids: string[]) => ids.forEach((id) => { const tr = document.querySelector(`#page tr[data-id="${CSS.escape(id)}"]`); if (tr) { tr.classList.remove('tia-flash'); void (tr as HTMLElement).offsetWidth; tr.classList.add('tia-flash'); } });
const tableCard = () => document.querySelector('#page .tbl')?.closest('.card') ?? document.querySelector('#page .tbl');
const pageCard = () => document.querySelector('#page .card') ?? document.querySelector('#page > div');

interface SR { lang: string; continuous: boolean; interimResults: boolean; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null; start(): void; stop(): void; abort(): void }
type SRCtor = new () => SR;
const getSR = (): SRCtor | undefined => (window as unknown as { SpeechRecognition?: SRCtor; webkitSpeechRecognition?: SRCtor }).SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: SRCtor }).webkitSpeechRecognition;
const WAKE = /(?:^|\b)(?:hey|hay|hi|okay|ok)[\s,.!:;-]*(?:tia|tea|tiya|thia|tya|teah|t[\s.]*i[\s.]*a)\b[\s,.!:;-]*/i;

const TiaContext = createContext<{ open: boolean; openTia: () => void; closeTia: () => void; run: (t: string) => void } | null>(null);
/** Open / close Ask Tia or send it a command from anywhere in the app. */
export const useTia = () => { const c = useContext(TiaContext); if (!c) throw new Error('useTia() needs <TiaProvider>.'); return c; };

/**
 * Ask Tia: the docked AI assistant (prototype v1.2.0). Mounted once inside the router. It owns the conversation, reads leads and follow-ups through the data layer,
 * writes through the query cache (Undo restores the old rows), and plugs its column and the status-bar button into the shell through `ShellSlotsProvider`.
 * Program Finder (`sa/finder`) keeps its own Tia: here the button and Ctrl+J do nothing on that route.
 */
export function TiaProvider({ children, userName }: { children: ReactNode; userName: string }) {
  const navigate = useNavigate();
  const route = useLocation().pathname.replace(/^\/+/, '');
  const qc = useQueryClient();
  const leadsQ = useResource('leads');
  const fuQ = useResource('sample__followups');
  const progQ = useResource('sample__programs');
  const saQ = useResource('sa_programs');
  const table = useLeadsTableState();
  const leads = useMemo(() => (leadsQ.data ?? []) as unknown as LeadRow[], [leadsQ.data]);
  const fu = useMemo(() => (fuQ.data ?? []) as unknown as FollowRow[], [fuQ.data]);
  const progs = useMemo(() => {
    const ex = ((progQ.data ?? []) as unknown as { name: string }[]).map((p) => p.name);
    const sa = ((saQ.data as unknown as { rows?: { cells: { a?: string }[] }[] } | undefined)?.rows ?? []).map((r) => r.cells[0]?.a ?? '').filter(Boolean);
    return [...ex, ...sa];
  }, [progQ.data, saQ.data]);

  const finder = route === 'sa/finder';
  const onLeads = route === 'leads';
  const selection = onLeads ? table.selection.map(String) : [];
  const D = useRef({ leads, fu, progs, route, selection, me: userName, finder });
  D.current = { leads, fu, progs, route, selection, me: userName, finder };

  const person = useMemo<Person | null>(() => {
    const m = /^lead(?:\/(.+))?$/.exec(route);
    if (!m) return null;
    const id = m[1] ?? 'L0';
    const l = leads.find((r) => r.id === id) ?? (m[1] ? undefined : leads[0]);
    if (l) return { id: l.id, name: l.name, code: l.code, email: l.email, phone: phoneOf(l), status: l.status, assigned: l.assigned, created: l.created, prog: l.prog ?? [], rank: l.rank, age: l.f?.age ?? '', eng: l.f?.eng ?? '', fromLead: true };
    const f = fu.find((r) => r.id === id);
    if (f) return { id: f.id, name: f.name, code: f.code, email: f.email, phone: f.phone, status: f.lstatus, assigned: f.assigned, created: isoFromText(f.created), prog: [f.program], rank: f.rank, fromLead: false };
    const first = leads[0];
    return first ? { id: first.id, name: first.name, code: first.code, email: first.email, phone: phoneOf(first), status: first.status, assigned: first.assigned, created: first.created, prog: first.prog ?? [], rank: first.rank, age: first.f?.age ?? '', eng: first.f?.eng ?? '', fromLead: true } : null;
  }, [route, leads, fu]);
  const personR = useRef(person);
  personR.current = person;

  /* ---------------- state */
  const [open, setOpen, openR] = useRS(false);
  const [view, setView, viewR] = useRS<View>('empty');
  const [msgs, setMsgsS] = useState<Msg[]>([]);
  const msgsR = useRef<Msg[]>([]);
  const setMsgs = (fn: (m: Msg[]) => Msg[]) => { const n = fn(msgsR.current); msgsR.current = n; setMsgsS(n); };
  const [busy, setBusyS, busyR] = useRS<Phase | null>(null);
  const [voice, setVoice, voiceR] = useRS(false);
  const [mic, setMicS, micR] = useRS(false);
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
  const composer = useRef<TiaComposerHandle>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const glowEl = useRef<TiaGlowHandle>(null);
  const toast = (m: string) => setToastMsg(m);

  /* ---------------- chips, context, placeholders */
  const sel = selection.length;
  const chips = sel ? ['Summarize these leads', 'Assign them'] : person ? ['Summarize this lead', 'Draft a follow-up', 'Add a note', 'Set a follow-up date'] : ['Summary for today', 'Show qualified leads', 'Overdue follow-ups', 'Add Lead', 'Add Task', 'Add Invoice'];
  const hints = useMemo(() => ['Ask TIA anything…', ...chips.filter((x) => !/^Add (Task|Invoice)$/.test(x)).map((x) => `${x}…`)], [chips.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps
  const commands = useMemo(() => [...new Set([...chips, 'Summary for today', 'Show qualified leads', 'Overdue follow-ups', 'Add Lead'])], [chips.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------------- messages */
  const mapMsg = (mid: string, fn: (m: TiaMsg) => TiaMsg) => setMsgs((ms) => ms.map((m) => (m.id === mid && m.role === 'tia' ? fn(m) : m)));
  const addBlock = (mid: string, b: Block) => mapMsg(mid, (m) => ({ ...m, blocks: [...m.blocks, b] }));
  const patchBlock = (mid: string, bid: string, patch: Partial<Block>) => mapMsg(mid, (m) => ({ ...m, blocks: m.blocks.map((b) => (b.id === bid ? ({ ...b, ...patch } as Block) : b)) }));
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
  const addUser = (text: string) => {
    if (viewR.current !== 'chat') { releaseTiaEngine(); setView('chat'); setMsgs(() => []); }
    setMsgs((ms) => [...ms, { id: uid('u'), role: 'user', text }]);
  };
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
  const finish = (mid: string, based?: BasedPart[] | null, fuChips?: string[]) => {
    sfx('done');
    if (based) addBlock(mid, { id: uid('b'), t: 'based', parts: based });
    if (fuChips) addBlock(mid, { id: uid('b'), t: 'chips', items: fuChips });
    addBlock(mid, { id: uid('b'), t: 'copy' });
    setBusy(null);
  };
  const waitCard = (mid: string, kind: ConfirmKind, title: string, fields: TiaField[], note?: string) => {
    addBlock(mid, { id: uid('b'), t: 'confirm', kind, title, fields, note, state: 'pending' });
    window.setTimeout(() => setTiaLookAt(document.querySelector<HTMLElement>('.tia .tx-conf .tx-glow')), 60);
    setBusy(null); engS('waiting');
  };

  /* ---------------- data writes (through the query cache; Undo restores the old rows) */
  const write = <T,>(resource: 'leads' | 'sample__followups', fn: (rows: T[]) => T[]) => {
    const key = resourceKey(resource);
    qc.setQueryDefaults(key, { staleTime: Infinity }); // a write stays until a real mutation + refetch exists
    qc.setQueryData<T[]>(key, (old) => fn(old ?? []));
  };
  const writeLeads = (fn: (r: LeadRow[]) => LeadRow[]) => write<LeadRow>('leads', fn);
  const writeFu = (fn: (r: FollowRow[]) => FollowRow[]) => write<FollowRow>('sample__followups', fn);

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
  const celebrate = (mid: string) => { const who = document.querySelector<HTMLElement>(`[data-mid="${mid}"] .tx-who`); if (who) { who.style.position = 'relative'; tiaSparks(who, 8, true); } };

  /* ---------------- intents */
  const row = (r: LeadRow): { key: string; cells: Cell[]; act: Action } => ({ key: r.id, cells: [r.name, { pill: r.status }, ownerOf(r) || 'Unassigned'], act: { k: 'open', id: r.id } });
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
        const { leads: L, fu: F } = D.current;
        const nw = newSince(L), od = overdueList(F), qn = byStatus(L, 'Qualified').length, cn = byStatus(L, 'Contacted').length, nq = nw.filter((r) => r.status === 'Qualified').length;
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
          addBlock(m, { id: uid('b'), t: 'mini', title: 'Leads', small: `5 of ${r.length}`, head: ['Lead', 'Status', 'Assigned to'], rows: r.slice(0, 5).map(row), footer: { label: 'Open in Leads with this filter →', act: { k: 'filter', status: s } } });
          finish(m, [{ label: `Leads · Status = ${s}`, act: { k: 'filter', status: s } }, ' · newest first · archived not included'], ['Only mine', 'Export to Excel', 'Assign them']);
        });
      });
    },
    overdue() {
      respond(['Looking through your follow-ups'], (m) => {
        const r = overdueList(D.current.fu);
        if (!r.length) { stream(m, ['Nothing is overdue — every follow-up is on time.'], () => finish(m, null, ['Summary for today'])); return; }
        const o = r[0];
        stream(m, [{ b: `${r.length} follow-up${r.length > 1 ? 's' : ''}` }, ` ${r.length > 1 ? 'are' : 'is'} past ${r.length > 1 ? 'their' : 'its'} date. ${o.row.name.split(' ')[0]} is the oldest — ${daysLate(o.iso)} day${daysLate(o.iso) > 1 ? 's' : ''}.`], () => {
          addBlock(m, { id: uid('b'), t: 'mini', title: 'Overdue follow-ups', small: r.length > 5 ? `5 of ${r.length}` : String(r.length), head: ['Lead', 'Due', 'Assigned to'],
            rows: r.slice(0, 5).map((x) => ({ key: x.row.id, cells: [x.row.name, { late: fmtDate(x.iso) }, ownerOf(x.row) || 'Unassigned'], act: { k: 'open', id: x.row.id } as Action })), footer: { label: 'Open Follow-ups →', act: { k: 'go', path: 'leads/follow-ups' } } });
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
    exportX() {
      respond(['Preparing the export'], (m) => stream(m, ["I'll export the Qualified leads. Change anything before you confirm."], () => waitCard(m, 'export', 'Export leads to Excel', [
        { key: 's', label: 'Status', kind: 'select', options: ['Qualified', 'Contacted', 'All statuses'], value: 'Qualified' }, { key: 'a', label: 'Include archived', kind: 'select', options: ['No', 'Yes'], value: 'No' }])), 'asking');
    },
    addLead() {
      respond(['Reading your message'], (m) => stream(m, ["Sure — fill what you know. I'll check for duplicates before anything is saved."], () => {
        addBlock(m, { id: uid('b'), t: 'form', programs: D.current.progs.length ? D.current.progs : ['Travel in Turkey'], state: 'open' });
        setBusy(null);
      }), 'asking');
    },
    error() {
      setBusy('thinking');
      const mid = uid('m');
      setMsgs((ms) => [...ms, { id: mid, role: 'tia', phase: 'working', status: 'Thinking…', steps: [], blocks: [] }]);
      setLiveId(mid);
      later(() => { setBusy(null); setErrPulse(true); mapMsg(mid, (m) => ({ ...m, phase: 'error', blocks: [{ id: uid('b'), t: 'error', retry: 'Summary for today' }] })); later(() => setErrPulse(false), 3000); }, 1400);
    },
    leadSummary() {
      const l = personR.current; if (!l) return;
      respond(['Reading the lead', 'Checking notes and follow-ups', 'Checking programs'], (m) => {
        const f = nextFollowUp(l, D.current.fu);
        const gaps = [!f && 'No follow-up date', !l.rank && 'No rank', l.age === '' && 'No birth date', l.eng === '' && 'No English level'].filter(Boolean) as string[];
        stream(m, [{ b: l.name }, ' is ', l.status ? { b: l.status } : 'without a status', l.prog.length ? `, interested in ${l.prog.join(', ')}` : '', `, ${l.assigned ? `assigned to ${l.assigned}` : 'not assigned yet'}.${gaps.length ? ' The gaps to act on are below.' : ''}`], () => {
          addBlock(m, { id: uid('b'), t: 'record', title: 'Lead', small: l.code, rows: [['Email', l.email], ['Phone Number', l.phone || '—'], ['Status', l.status || '—'], ['Next follow-up', f ? fmtDate(f) : '—'], ['Assigned to', l.assigned || 'Unassigned'], ['Created', fmtDate(l.created)]], gaps });
          finish(m, [`${l.name} · lead record, follow-ups`], ['Set a follow-up date', 'Draft a follow-up', 'Add a note']);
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
        stream(m, ['Of these ', { b: String(r.length) }, `: ${r.filter((x) => x.status === 'Qualified').length} Qualified, ${r.filter((x) => !nextFollowUp(x, D.current.fu)).length} without a follow-up date, ${r.filter((x) => !ownerOf(x)).length} unassigned.`, ...(top ? [' Most are interested in ', { b: top[0] }, '.'] : [])],
          () => finish(m, [`${r.length} selected lead${r.length > 1 ? 's' : ''}`], ['Assign them']));
      });
    },
    assign() {
      const ids = D.current.selection; const r = ids.map((id) => D.current.leads.find((x) => x.id === id)).filter(Boolean) as LeadRow[];
      respond(['Checking team load'], (m) => {
        const load = OWNERS.map((o): [string, number] => [o, activeLeads(D.current.leads).filter((x) => ownerOf(x) === o).length]).sort((a, b) => a[1] - b[1]);
        const pick = load[0][0];
        stream(m, [`${pick.split(' ')[0]} has the lightest load (${load[0][1]} active leads), so I'd assign them to ${pick.split(' ')[0]}.`], () => waitCard(m, 'assign', `Assign ${r.length} lead${r.length > 1 ? 's' : ''}`,
          [{ key: 'o', label: 'Assigned to', kind: 'select', options: OWNERS, value: pick, menuField: 'Assigned to' }], `${r.slice(0, 6).map((x) => x.name).join(', ')}${r.length > 6 ? ` and ${r.length - 6} more` : ''}`));
      }, 'asking');
    },
    assignFiltered() {
      const ids = lastList.current.length ? lastList.current : byStatus(D.current.leads, 'Qualified').slice(0, 5).map((x) => x.id);
      setLeadsTable({ selection: ids });
      D.current.selection = ids;
      if (D.current.route !== 'leads') { go('leads'); later(() => R.assign(), 700); } else R.assign();
    },
  };

  const run = (text: string) => {
    if (busyR.current) return;
    if (!openR.current) openTia();
    addUser(text);
    const t = text.toLowerCase(), n = D.current.selection.length, l = personR.current;
    if (/error|fail/.test(t)) return R.error();
    if (n && /summarize these/.test(t)) return R.selSummary();
    if (n && /assign/.test(t)) return R.assign();
    if (l && /this lead/.test(t)) return R.leadSummary();
    if (l && /draft|follow-up message|formal|shorter/.test(t)) return R.draft(/formal/.test(t) ? 'formal' : /shorter/.test(t) ? 'short' : '');
    if (l && /note/.test(t)) return R.note();
    if (l && /follow-up date|follow up date|set a follow/.test(t)) return R.setFu();
    if (/summary|today|my day/.test(t)) return R.summary();
    if (/overdue/.test(t)) return R.overdue();
    if (/qualified|show.*lead|all leads/.test(t)) return R.list('Qualified');
    if (/contacted/.test(t)) return R.list('Contacted');
    if (/add lead|new lead|create lead/.test(t)) return R.addLead();
    if (/only mine/.test(t)) return R.mine();
    if (/export/.test(t)) return R.exportX();
    if (/assign them/.test(t)) return R.assignFiltered();
    const om = /^open (.+)$/.exec(t);
    if (om) {
      const nm = om[1].trim();
      const x = activeLeads(D.current.leads).find((r) => r.name.toLowerCase() === nm);
      if (x) return R.openLead(x.id, x.name, nextFollowUp(x, D.current.fu));
      const f = D.current.fu.find((r) => r.name.toLowerCase() === nm); // **[OUT OF SCOPE – suggestion]** the sample follow-ups belong to people who are not in the 25 sample leads
      if (f) return R.openLead(f.id, f.name, isoFromText(f.fdate));
    }
    if (/add task|add invoice/.test(t)) return R.say('I can do that in the full product. In this prototype, try a lead flow:', ['Add Lead', 'Show qualified leads']);
    return R.say('I can help with your leads, follow-ups, notes and tasks. Here are a few things to try:', ['Summary for today', 'Show qualified leads', 'Add Lead']);
  };
  const runR = useRef(run); runR.current = run;

  /* ---------------- forms and confirmations */
  const validateLead = (v: Record<string, string>) => {
    const er: Record<string, string> = {};
    if (!v.n.trim()) er.n = 'Enter the full name';
    const e = emailError(v.e.trim().toLowerCase());
    if (e) er.e = e;
    return er;
  };
  const submitLead = (bid: string, v: Record<string, string>) => {
    const n = v.n.trim(), e = v.e.trim().toLowerCase(), p = v.p.trim(), g = v.g;
    const last = [...msgsR.current].reverse().find((m) => m.role === 'tia' && m.blocks.some((b) => b.id === bid));
    if (!last) return;
    patchBlock(last.id, bid, { state: 'sent', sent: `${n} · ${e}` } as Partial<Block>);
    const digits = p.replace(/\D/g, '').slice(-9);
    const dup = D.current.leads.find((l) => l.email === e || (digits && phoneOf(l).replace(/\D/g, '').endsWith(digits)));
    respond(['Checking for duplicates'], (m) => stream(m, dup ? ['Heads up — ', { b: `${dup.name} (${dup.code})` }, ` already has this ${dup.email === e ? 'email' : 'phone number'}. Create anyway?`] : ['No duplicates found. Please review — nothing changes until you confirm.'], () => {
      if (dup) addBlock(m, { id: uid('b'), t: 'mini', title: 'Possible duplicate', small: '1', head: ['Lead', 'Status', 'Assigned to'], rows: [row(dup)] });
      waitCard(m, 'lead', `Create lead — ${n}`, [
        { key: 'n', label: 'Full name', required: true, maxLength: 80, value: n }, { key: 'e', label: 'Email', required: true, maxLength: 80, value: e }, { key: 'p', label: 'Phone Number', value: p },
        { key: 'g', label: 'Programs', kind: 'select', options: D.current.progs, value: g, menuField: 'Programs' }]);
    }), 'asking');
  };
  const doing = (mid: string, bid: string, fn: () => void) => { patchBlock(mid, bid, { state: 'saving' } as Partial<Block>); setBusy('doing'); later(() => { setBusy(null); fn(); }, 900); };
  const done = (mid: string, bid: string, info: Omit<DoneInfo, 'undo'> & { undo?: () => void }) => {
    patchBlock(mid, bid, { state: 'done', done: { ...info, undo: info.undo ? () => { info.undo!(); patchBlock(mid, bid, { state: 'undone' } as Partial<Block>); } : undefined } } as Partial<Block>);
    celebrate(mid);
  };
  const confirm = (mid: string, bid: string, kind: ConfirmKind, v: Record<string, string>) => {
    const p = personR.current;
    if (kind === 'lead') {
      const name = (v.n ?? '').trim(), email = (v.e ?? '').trim();
      if (!name || !EMAIL_RE.test(email)) { toast('Enter a full name and a valid email'); return; }
      doing(mid, bid, () => {
        const i = D.current.leads.length;
        const l = {
          id: `LT${Date.now().toString(36)}`, name, code: `#${9847253 + 37 * i}`, email: email.toLowerCase(), assigned: '', status: '', rank: '', dup: false, archived: false, prog: [v.g], labels: [], progs: [], src: '', created: today(), upd: '0', ln: 0, mn: 0, ref: '', si: null, lnLatest: null,
          f: { eng: '', uni: '', age: '', phone: parsePhone(v.p ?? '') ?? ['', ''], wa: null, screen: '', gender: '', partner: '' },
        } as unknown as LeadRow;
        writeLeads((r) => [l, ...r]);
        setStatusFilter(null);
        goLeads(() => { touch(tableCard()); flashRows([l.id]); });
        done(mid, bid, { text: `Lead created · ${l.code}`, link: { label: 'Open', act: { k: 'open', id: l.id } }, undo: () => writeLeads((r) => r.filter((x) => x.id !== l.id)) });
      });
    } else if (kind === 'note' && p) {
      const t = (v.t ?? '').trim();
      if (!t) { toast('Write the note first'); return; }
      doing(mid, bid, () => {
        const stamp = { on: today(), by: D.current.me, at: fmtDate(today()) };
        const before = p.fromLead ? D.current.leads.find((x) => x.id === p.id) : D.current.fu.find((x) => x.id === p.id);
        if (p.fromLead) writeLeads((r) => r.map((x) => (x.id === p.id ? { ...x, ln: x.ln + 1, lnLatest: stamp } : x)));
        else writeFu((r) => r.map((x) => (x.id === p.id ? { ...x, ln: x.ln + 1, lnLatest: { at: stamp.at, by: stamp.by } } : x)));
        window.setTimeout(() => touch(pageCard()), 50);
        done(mid, bid, { text: 'Note added', undo: () => { if (p.fromLead) writeLeads((r) => r.map((x) => (x.id === p.id ? (before as LeadRow) : x))); else writeFu((r) => r.map((x) => (x.id === p.id ? (before as FollowRow) : x))); } });
      });
    } else if (kind === 'fu' && p) {
      const d = v.d, ch = v.c;
      if (!d || d < today()) { toast('Pick today or a later date'); return; }
      doing(mid, bid, () => {
        const src = D.current.fu.find((x) => x.id === p.id);
        const f = { ...(src ?? {}), id: `FUT${Date.now().toString(36)}`, name: p.name, code: p.code, email: p.email, phone: p.phone, assigned: p.assigned, program: p.prog[0] ?? '', lstatus: p.status, ln: 1, lnLatest: { at: fmtDate(today()), by: D.current.me }, fst: d === today() ? 'Due today' : 'Upcoming', mn: 0, src: src?.src ?? '', rank: p.rank, labels: [], created: fmtDate(p.created), upd: fmtDate(today()), fdate: fmtDate(d), channel: ch, lnFollow: { kind: d === today() ? 'today' : 'upcoming', date: fmtDate(d) } } as unknown as FollowRow;
        writeFu((r) => [f, ...r]);
        window.setTimeout(() => touch(pageCard()), 50);
        done(mid, bid, { text: `Follow-up set for ${fmtDate(d)} · ${ch}`, undo: () => writeFu((r) => r.filter((x) => x.id !== f.id)) });
      });
    } else if (kind === 'assign') {
      const o = v.o, ids = [...D.current.selection];
      doing(mid, bid, () => {
        const before = new Map(D.current.leads.filter((r) => ids.includes(r.id)).map((r) => [r.id, r.assigned]));
        writeLeads((r) => r.map((x) => (before.has(x.id) ? { ...x, assigned: o } : x)));
        setLeadsTable({ selection: [] });
        goLeads(() => { touch(tableCard()); flashRows(ids); });
        done(mid, bid, { text: `${before.size} lead${before.size > 1 ? 's' : ''} assigned to ${o}`, undo: () => writeLeads((r) => r.map((x) => (before.has(x.id) ? { ...x, assigned: before.get(x.id) ?? '' } : x))) });
      });
    } else if (kind === 'export') {
      const s = v.s;
      doing(mid, bid, () => done(mid, bid, { text: `Export ready · ${s.replace(/ /g, '_')}_leads.xlsx (sample)` }));
    }
  };
  const cancel = (mid: string, bid: string) => patchBlock(mid, bid, { state: 'cancelled' } as Partial<Block>);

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
    stop(true); releaseTiaEngine(); setLiveId(null); endCap(true); if (drec.current) dictEnd(); try { speechSynthesis.cancel(); } catch { /* none */ }
    (document.querySelector('[data-act=askTia]') as HTMLElement | null)?.focus();
  }
  const newChat = () => { stop(true); setMsgs(() => []); setLiveId(null); setView('empty'); };
  const toggle = () => (openR.current ? closeTia() : openTia());

  /* ---------------- "Hey Tia" + dictation */
  const SRC = getSR();
  const rec = useRef<SR | null>(null);
  const wakeFrom = useRef(0), curFull = useRef(''), lastCmd = useRef(''), silT = useRef(0), restarts = useRef<number[]>([]), fake = useRef(false);
  const drec = useRef<SR | null>(null);
  const dStream = useRef<MediaStream | null>(null), dAc = useRef<AudioContext | null>(null), dRaf = useRef(0);
  const stopRec = () => { const r = rec.current; rec.current = null; if (r) { r.onend = r.onerror = r.onresult = null; try { r.abort(); } catch { /* idle */ } } };
  function endCap(cancel?: boolean) {
    window.clearTimeout(silT.current);
    if (mode.current !== 'cap') return;
    mode.current = 'wake'; wakeFrom.current = curFull.current.length;
    const cmd = lastCmd.current; lastCmd.current = '';
    setDraft('');
    if (cancel || !cmd) { voiceTurn.current = false; glow.off(); return; }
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
  const micUI = () => { /* header + button read `mic` from state */ };
  const listen = () => {
    if (!SRC || rec.current || !micR.current) return;
    const r = new SRC();
    r.continuous = true; r.interimResults = true; r.lang = 'en-US';
    r.onresult = (e) => { curFull.current = [...Array.from(e.results)].map((x) => x[0].transcript).join(' ').replace(/\s+/g, ' ').trim(); glow.pulse(0.6); feed(); };
    r.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { setMicS(false); stopRec(); glow.untap(); endCap(true); glow.off(); toast('Microphone is blocked. Allow it in the browser to use “Hey Tia”'); } };
    r.onend = () => {
      rec.current = null; wakeFrom.current = 0;
      if (mode.current === 'cap') { capStart.current = 0; endCap(); }
      if (!micR.current) return;
      const now = Date.now(); restarts.current = restarts.current.filter((t) => now - t < 5000); restarts.current.push(now);
      if (restarts.current.length > 6) { setMicS(false); glow.untap(); micUI(); return; }
      window.setTimeout(listen, 300);
    };
    try { r.start(); rec.current = r; } catch { /* already started */ }
  };
  const setMic = (on: boolean, quiet?: boolean) => {
    if (on && !SRC && !fake.current) { toast('Voice commands need Chrome or Edge'); return; }
    setMicS(on);
    if (on) { void glow.tap(); listen(); } else { stopRec(); glow.untap(); endCap(true); glow.off(); }
    if (on && !quiet) { glow.on('listen'); window.setTimeout(() => { if (mode.current !== 'cap' && !voiceTurn.current) glow.off(); }, 1600); }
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

  /* the composer's send: typed "Hey Tia, <command>" behaves like the voice command */
  const onSend = (v: string) => {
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
  useLayoutEffect(() => { const b = bodyRef.current; if (b) b.scrollTop = b.scrollHeight; }, [msgs, view, open]);
  useEffect(() => { if (open && view === 'empty') { const t = window.setTimeout(() => speak('Hey, how can I help you today?'), 300); return () => window.clearTimeout(t); } return undefined; }, [open, view]); // eslint-disable-line react-hooks/exhaustive-deps
  /* Ctrl/⌘ + J opens Ask Tia (⌘K stays search); Esc closes it */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (D.current.finder) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') { e.preventDefault(); if (!openR.current) openTia(); else composer.current?.focus(); }
      if (e.key === 'Escape' && openR.current && !document.querySelector('.popover') && !document.querySelector('[role=dialog],.overlay') && !e.defaultPrevented) {
        const a = document.activeElement; const col = document.getElementById('tia');
        if ((col && a && col.contains(a)) || a === document.body) closeTia();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  /* the daily peek: once a day, 2.5 s after the data is in, only when something is overdue */
  useEffect(() => {
    if (!fuQ.data || peekGone) return undefined;
    const t = window.setTimeout(() => {
      if (openR.current || D.current.finder || /^(sa\/)?(create|core)/.test(D.current.route)) return;
      let shown = false; try { shown = localStorage.getItem('tiaPeek') === today(); } catch { /* storage blocked */ }
      const n = overdueList(D.current.fu).length;
      if (shown || !n) return;
      void loadTiaKit().catch(() => undefined);
      setPeek(n);
    }, 2500);
    return () => window.clearTimeout(t);
  }, [!!fuQ.data, peekGone]); // eslint-disable-line react-hooks/exhaustive-deps
  const dismissPeek = () => { try { localStorage.setItem('tiaPeek', today()); } catch { /* storage blocked */ } setPeek(null); setPeekGone(true); };
  /* mic setting comes back when the browser already allows the microphone */
  useEffect(() => {
    if (!SRC) return;
    try { if (localStorage.getItem('tiaMic') === '1' && navigator.permissions) void navigator.permissions.query({ name: 'microphone' as PermissionName }).then((p) => { if (p.state === 'granted') setMic(true, true); }).catch(() => undefined); } catch { /* none */ }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  /* test hook (prototype `window.__TIA`) */
  useEffect(() => {
    (window as unknown as { __TIA?: unknown }).__TIA = { open: openTia, close: closeTia, run: (t: string) => runR.current(t), hear: (t: string) => { fake.current = true; if (!micR.current) setMic(true, true); curFull.current = `${curFull.current} ${t}`.trim(); glow.pulse(0.8); feed(); }, width: () => wPref };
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
  const A: MessageActions = { act, run, submitLead, confirm, cancel, validateLead };
  const onWidthChange = (w: number, persist: boolean) => { setWPref(w); if (persist) { try { if (w === TIA_DEFAULT_WIDTH) localStorage.removeItem('tiaW'); else localStorage.setItem('tiaW', String(w)); } catch { /* storage blocked */ } } };

  /* ---------------- the column */
  const ctxText = person ? `${person.name} · ${person.code}` : sel ? `${sel} selected lead${sel > 1 ? 's' : ''}` : '';
  const dropCtx = () => { if (person) go('leads'); else setLeadsTable({ selection: [] }); };
  const back = () => setView(viewR.current === 'kbnew' ? 'kb' : viewR.current === 'kb' ? 'history' : msgsR.current.length ? 'chat' : 'empty');
  const column = (
    <AskTiaPanel
      width={wPref} onWidthChange={onWidthChange} busy={!!busy} phase={busy} bodyRef={bodyRef} hint={hint} error={errPulse}
      header={<TiaHeader view={view === 'chat' || view === 'empty' ? 'chat' : view} micOn={mic} voiceOn={voice}
        onHistory={() => setView('history')} onBack={back} onMic={() => setMic(!micR.current)} onNewChat={newChat} onClose={closeTia}
        onVoice={() => { setVoice(!voiceR.current); try { speechSynthesis.cancel(); } catch { /* none */ } hintR.current(!voiceR.current ? 'Tia will read her replies aloud' : "Tia's voice is off"); }} />}
      footer={<TiaComposer
        ref={composer} value={draft} onChange={setDraft} onSend={onSend} onStop={() => stop()} busy={!!busy} recording={recording} hints={hints} commands={commands}
        onMic={() => (drec.current ? dictEnd() : void dictStart())} onAttach={() => toast('Attach PDF — not part of this flow')} onFocusBox={setTiaLookAt} onSound={sfx}
        context={ctxText ? <TiaContextChip onDrop={dropCtx}>{ctxText}</TiaContextChip> : undefined} />}
    >
      {view === 'empty' ? <TiaEmptyState chips={chips} onChip={run} onChipHover={setTiaLookAt} listening={mic} />
        : view === 'chat' ? msgs.map((m) => <TiaMessageView key={m.id} msg={m} A={A} head3d={liveId === m.id} speaking={speakId === m.id} />)
          : view === 'history' ? <TiaHistoryView chats={CHATS} onKnowledgeBase={() => setView('kb')} onNewChat={newChat} onOpenChat={() => setView(msgs.length ? 'chat' : 'empty')} />
            : view === 'kb' ? <TiaKnowledgeBase onAdd={() => setView('kbnew')} />
              : <TiaNewKnowledgeBase onCancel={() => setView('kb')} onContinue={() => toast('Knowledge base setup is not part of this prototype')} />}
    </AskTiaPanel>
  );

  const sound = useSyncExternalStore(subscribeSfx, getSfxOn);
  const slots = useMemo<ShellSlots>(() => ({ sound, onSound: setSfxOn, ...(finder ? {} : {
    aside: open ? column : null, onAskTia: toggle, onAskTiaHover: () => { void loadTiaKit().catch(() => undefined); }, askTiaOpen: open, askTiaListening: mic,
  }) }), [finder, open, mic, column, sound]); // eslint-disable-line react-hooks/exhaustive-deps
  const ctx = useMemo(() => ({ open, openTia, closeTia, run: (t: string) => runR.current(t) }), [open]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <TiaContext.Provider value={ctx}>
      <ShellSlotsProvider value={slots}>{children}</ShellSlotsProvider>
      <TiaGlow ref={glowEl} on={glowS.on} fast={glowS.fast} />
      {peek ? <TiaPeek count={peek} onDismiss={dismissPeek} onShow={() => { dismissPeek(); openTia(); runR.current('Overdue follow-ups'); }} /> : null}
      {!open && sel > 0 && pillPos && !finder ? <TiaSelectionPill count={sel} left={pillPos.left} bottom={pillPos.bottom} onAsk={() => { openTia(); newChat(); }} /> : null}
      {toastMsg ? <Toast message={toastMsg} open autoClose onClose={() => setToastMsg(null)} /> : null}
    </TiaContext.Provider>
  );
}
