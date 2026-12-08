import { useCallback, useEffect, useRef, useState } from 'react';
import type { TiaMessage } from '@/components/study-abroad/TiaPanel';
import { COUNTRIES, PROGRAMS, SCHOOL, STUDENT, STUDENTS, egpShort, eligibility, type Student } from '@/components/study-abroad/_shared/saData';
import { act, catalogPrograms, getSaApp } from './store';
import { effectiveStudent, programMatches, sortPrograms, type FinderState } from './logic';

type Handler = () => void;
interface Msg extends Omit<TiaMessage, 'chips' | 'action'> { id: number; live?: boolean; chips?: { label: string; go: Handler }[]; action?: { label: string; go: Handler } }
interface Opt { label: string; v: string | number }
interface Question { key: 'lead' | 'country' | 'level' | 'q' | 'maxEGP'; pill: number; q: string; opts: (ans: Record<string, string | number>) => Opt[] }

const rm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, rm() ? Math.min(ms, 60) : ms));

function results() {
  const s = getSaApp();
  const f = s.finder;
  const lead = effectiveStudent(f);
  const pool = f.nonPartner ? PROGRAMS : catalogPrograms(s);
  const list = sortPrograms(pool.filter((p) => programMatches(p, f)), f.sort, lead);
  const els = lead ? list.map((p) => eligibility(p, lead).k) : [];
  return { list, nSchools: new Set(list.map((p) => p.schoolId)).size, meets: els.filter((k) => k === 'meets').length, lead };
}

const QS: Question[] = [
  { key: 'lead', pill: 3, q: 'Who are we searching for?', opts: () => STUDENTS.slice(0, 5).map((st) => ({ label: st.name, v: st.id })).concat([{ label: 'No specific student', v: '' }]) },
  { key: 'country', pill: 1, q: 'Which country would they like to study in?', opts: () => Array.from(new Set(catalogPrograms(getSaApp()).map((p) => SCHOOL[p.schoolId].country))).map((c) => ({ label: COUNTRIES[c].name, v: c })).concat([{ label: 'Any country', v: '' }]) },
  { key: 'level', pill: 2, q: 'What study level?', opts: () => ['Foundation', "Bachelor's", "Master's"].map((l) => ({ label: l, v: l })).concat([{ label: 'Any level', v: '' }]) },
  { key: 'q', pill: 0, q: 'Which field of study?', opts: () => [['Engineering', 'engineering'], ['Computer Science', 'computer'], ['Data', 'data'], ['Business', 'business'], ['Finance', 'finance']].map(([l, v]) => ({ label: l, v })).concat([{ label: 'Any field', v: '' }]) },
  {
    key: 'maxEGP', pill: -1, q: 'What’s the yearly budget?',
    opts: (ans) => { const ld: Student | undefined = ans.lead ? STUDENT[String(ans.lead)] : undefined; return (ld && ld.budget ? [{ label: ld.name.split(' ')[0] + '’s budget · up to ' + egpShort(ld.budget), v: ld.budget }] : []).concat([500000, 1000000, 2000000].map((v) => ({ label: 'Up to ' + egpShort(v), v }))).concat([{ label: 'No limit', v: 2500000 }]); },
  },
];

/** The Ask Tia conversation of Program Finder: five questions, each one a filter, then "Show my matches" (`TiaPanel` logic of the embedded app). */
export function useTia(scrollTop: () => void) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [started, setStarted] = useState(false);
  const run = useRef(0);
  const nid = useRef(1);
  const ans = useRef<Record<string, string | number>>({});
  const qi = useRef(0);
  const cur = useRef<{ Q: Question; opts: Opt[] } | null>(null);
  const snap = useRef<FinderState | null>(null);
  const busy = msgs.some((m) => m.from === 'tia' && m.live && (m.state === 'thinking' || m.state === 'doing'));

  const add = useCallback((m: Omit<Msg, 'id'>) => {
    const id = nid.current++;
    setMsgs((x) => x.map((y) => (y.from === 'tia' ? { ...y, live: false, chips: undefined, action: undefined } : y)).concat([{ id, ...m }]));
    return id;
  }, []);
  const patch = useCallback((id: number, p: Partial<Msg>) => setMsgs((x) => x.map((m) => (m.id === id ? { ...m, ...p } : m))), []);
  const flash = (i: number) => {
    const q = document.querySelector('.fsbar .sbar .q');
    const el = q ? Array.from(q.children).filter((n) => !n.classList.contains('vline'))[i] : null;
    if (!el) return;
    el.classList.remove('tiafill'); void (el as HTMLElement).offsetWidth; el.classList.add('tiafill'); setTimeout(() => el.classList.remove('tiafill'), 900);
  };
  const restore = () => { if (snap.current) act.finder(snap.current); snap.current = null; act.tiaBusy(false); };
  const clearOut = async () => { setMsgs((x) => x.map((m) => ({ ...m, leaving: true }))); await wait(420); setMsgs([]); };

  const showAll = () => { act.tiaBusy(false); scrollTop(); };

  async function askQ(n: number) {
    const r = run.current;
    qi.current = n;
    const Q = QS[n];
    await wait(260); if (r !== run.current) return;
    await clearOut(); if (r !== run.current) return;
    act.tiaBusy(true, 'asking');
    const a = add({ from: 'tia', state: 'thinking', tone: 'busy', label: 'Thinking..', live: true });
    await wait(700); if (r !== run.current) return;
    const opts = Q.opts(ans.current);
    cur.current = { Q, opts };
    patch(a, { state: 'idle', tone: 'normal', label: 'Question ' + (n + 1) + ' of ' + QS.length, reply: Q.q, chips: opts.map((o) => ({ label: o.label, go: () => void answer(o) })) });
  }
  async function answer(o: Opt) {
    if (!cur.current) return;
    const { Q } = cur.current;
    cur.current = null;
    const r = run.current;
    add({ from: 'user', lines: [o.label] });
    ans.current[Q.key] = o.v;
    if (o.v !== '' && !(Q.key === 'maxEGP' && Number(o.v) >= 2500000)) { act.finder({ [Q.key]: o.v } as Partial<FinderState>); if (Q.pill >= 0) flash(Q.pill); }
    if (qi.current + 1 < QS.length) { void askQ(qi.current + 1); return; }
    await wait(260); await clearOut(); if (r !== run.current) return;
    act.tiaBusy(true, 'doing');
    const a = add({ from: 'tia', state: 'doing', tone: 'busy', label: 'Searching programs..', live: true });
    await wait(1500); if (r !== run.current) return;
    const res = results();
    const n = res.list.length, ns = res.nSchools;
    const steps = QS.map((q) => {
      const v = ans.current[q.key];
      if (v === '' || v == null || (q.key === 'maxEGP' && Number(v) >= 2500000)) return null;
      return q.key === 'lead' ? STUDENT[String(v)].name : q.key === 'country' ? COUNTRIES[String(v)].name : q.key === 'maxEGP' ? 'Up to ' + egpShort(Number(v)) + ' / year' : q.key === 'q' ? q.opts(ans.current).find((x) => x.v === v)?.label ?? null : String(v);
    }).filter((x): x is string => !!x);
    const again = { label: 'Start over', go: () => { restore(); void start(true); } };
    const undo = { label: 'Undo filters', go: () => { restore(); add({ from: 'user', lines: ['Undo filters'] }); add({ from: 'tia', state: 'success', tone: 'ok', label: 'Filters restored', live: true, chips: [again] }); } };
    act.tiaBusy(true, n ? 'success' : 'asking');
    if (!n) { patch(a, { state: 'idle', tone: 'normal', label: 'No programs match', steps, reply: 'No programs match all of these answers. Try a wider budget or another country.', chips: [again, undo] }); return; }
    patch(a, {
      state: 'success', tone: 'ok', label: 'Found ' + n + ' program' + (n > 1 ? 's' : ''), steps,
      text: 'They’re at ' + ns + ' institution' + (ns > 1 ? 's' : '') + (res.lead ? ', and ' + res.lead.name.split(' ')[0] + ' meets the requirements for ' + res.meets + ' of them.' : '.'),
      action: { label: 'Show my matches', go: () => { showAll(); add({ from: 'user', lines: ['Show my matches'] }); add({ from: 'tia', state: 'success', tone: 'ok', label: 'Your matches are on the page', live: true, chips: [undo, again] }); } },
      chips: [undo, again],
    });
  }
  async function start(fromChat?: boolean) {
    setStarted(true);
    const r = ++run.current;
    ans.current = {}; cur.current = null;
    add({ from: 'user', lines: [fromChat ? 'Start over' : 'Find programs'] });
    if (!catalogPrograms(getSaApp()).length && !getSaApp().finder.nonPartner) {
      const a = add({ from: 'tia', state: 'thinking', tone: 'busy', label: 'Thinking..', live: true });
      await wait(800); if (r !== run.current) return;
      patch(a, { state: 'idle', tone: 'normal', label: '', reply: 'Your agency catalog is empty, so there are no programs to search yet. Load the sample catalog and we’ll start.', action: { label: 'Load sample catalog', go: () => { act.loadSample(); act.finderReset(); add({ from: 'user', lines: ['Load sample catalog'] }); setTimeout(() => begin(r), 60); } } });
      return;
    }
    begin(r);
  }
  function begin(r: number) {
    if (r !== run.current) return;
    snap.current = { ...getSaApp().finder };
    act.tiaBusy(true, 'asking');
    act.finder({ q: '', country: '', level: '', lead: '', intakes: [], eng: [], more: [], maxEGP: 2500000 });
    void askQ(0);
  }
  const submit = () => {
    const t = input.trim();
    if (!t) return;
    setInput('');
    if (msgs.length === 0 && !started) { void start(); return; }
    if (!cur.current) {
      add({ from: 'user', lines: [t] });
      add({ from: 'tia', state: 'idle', tone: 'normal', label: '', live: true, reply: 'Let’s find programs together. Tap “Start over” and answer a few quick questions.', chips: [{ label: 'Start over', go: () => { restore(); void start(true); } }] });
      return;
    }
    const x = t.toLowerCase();
    const o = cur.current.opts.find((p) => p.label.toLowerCase() === x) || cur.current.opts.find((p) => p.label.toLowerCase().includes(x) || x.includes(p.label.toLowerCase()));
    if (o) { void answer(o); return; }
    add({ from: 'user', lines: [t] });
    const { opts } = cur.current;
    add({ from: 'tia', state: 'idle', tone: 'normal', label: 'Question ' + (qi.current + 1) + ' of ' + QS.length, live: true, reply: 'Please pick one of these answers.', chips: opts.map((p) => ({ label: p.label, go: () => void answer(p) })) });
  };
  const reset = () => { setStarted(false); restore(); act.tiaBusy(true, 'asking'); run.current++; cur.current = null; ans.current = {}; setMsgs([]); setInput(''); };
  // Esc closes the panel, as in the app.
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') act.tia(false); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);

  const handlers = (label: string): Handler | undefined => {
    const last = [...msgs].reverse().find((m) => m.from === 'tia');
    return last?.chips?.find((c) => c.label === label)?.go ?? (last?.action?.label === label ? last.action.go : undefined);
  };
  const messages: TiaMessage[] = msgs.map(({ id: _id, live: _live, chips, action, ...m }) => ({ ...m, chips: chips?.map((c) => c.label), action: action?.label }));
  return {
    messages, input, busy, setInput, submit, reset,
    onChip: (label: string) => { if (label === 'Find programs' && !started && msgs.length === 0) { void start(); return; } handlers(label)?.(); },
    onAction: (label: string) => handlers(label)?.(),
    showAll,
  };
}
