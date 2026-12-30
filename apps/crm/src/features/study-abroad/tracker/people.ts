/** The students behind the Tracker's records (`sa-people__<program>`, extract-sa-tracker.py): application answers, documents, the agency review and the lead cards. */
import { useMemo, useSyncExternalStore } from 'react';
import { useResource, type ResourceKey } from '@crm/data';
import { programSlug } from '@crm/shared/table/ProgramTablePage';
import type { LeadCardsData } from '@/components/organisms/SideProfile/sections';
import type { SaRec } from './model';

export interface Person {
  name: string; email: string; phone: string; status: string; reviewBy?: string; reviewAt?: string; submitted?: string; rejWhy?: string; rejNote?: string;
  docs: Array<{ name: string; s: string; at?: string; ver?: number }>;
  answers: Record<'main' | 'edu' | 'eng' | 'prog', [string, string?][]>;
  lead: { id: string; status?: string; rank?: string };
  card: LeadCardsData;
  /** The student's own row (header and info cards of the full profile). */
  row: { code: string; assigned: string; partner: string; visa: string; start: string; end: string; stage: string; labels?: string[] };
}
export interface PeopleFile { program: string; people: Record<string, Person>; records: Record<string, { labels?: string[]; stage?: string }>; /** The row `#sa/profile` (no id) opens: the first tracker row, whose labels differ from the application's. */ first?: { id: string; labels: string[] } }

export function usePeople(program: string) {
  return useResource(`sa-people__${programSlug(program)}` as ResourceKey).data as unknown as PeopleFile | undefined;
}

/* ---------- the application's answers and review comments (kept for the session) */
export const SECTIONS = [['Personal info', 'main'], ['Education', 'edu'], ['English test', 'eng'], ['Program questions', 'prog']] as const;
export interface Comment { id: string; key: string; text: string; notify: boolean; by: string; at: string; resolved: boolean }

const EDITS = new Map<string, Record<string, string>>();
const COMMENTS = new Map<string, Comment[]>();
const subs = new Set<() => void>();
let version = 0;
export const bump = () => { version += 1; subs.forEach((f) => f()); };
export const useReviewVersion = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => version);

export const editsOf = (studentId: string) => EDITS.get(studentId) ?? {};
export function setEdits(studentId: string, v: Record<string, string>) { EDITS.set(studentId, v); bump(); }

const blank = (v?: string) => v == null || v === '' || v === '—';
const num = (r: SaRec) => +String(r.id).replace(/\D/g, '') || 0;

/** The four sections of the application with what is answered (`data(r)`): an application still in progress has a third of its answers empty. */
export function answersOf(r: SaRec, p: Person, draft: Record<string, string> = {}) {
  const e = { ...editsOf(r.studentId ?? ''), ...draft }, n = num(r);
  return SECTIONS.map(([title, k], si) => ({ title, k, qs: p.answers[k].map(([q, v], qi) => {
    const key = `${k}:${qi}`;
    const val = key in e ? e[key] : r.ss === 'In progress' && (si * 5 + qi + n) % 3 === 0 ? '' : v ?? '';
    return { key, q, val };
  }) }));
}
export type Answers = ReturnType<typeof answersOf>;
export function answerStat(D: Answers) {
  const all = D.flatMap((s) => s.qs), ok = all.filter((q) => !blank(q.val)).length;
  return { ok, all: all.length, pct: all.length ? Math.round((ok * 100) / all.length) : 0 };
}
export const answered = (s: Answers[number]) => s.qs.filter((q) => !blank(q.val)).length;

export function commentsOf(r: SaRec): Comment[] {
  let c = COMMENTS.get(r.id);
  if (!c) {
    const ago = (d: number) => { const x = new Date(); x.setDate(x.getDate() - d); return x.toISOString().slice(0, 10); };
    c = [];
    if (r.ss === 'Fixing') c.push({ id: `c${r.id}`, key: 'main', text: r.fixNote || 'Please check this answer', notify: true, by: 'Saeed Gamal', at: ago(2), resolved: false });
    else if (r.ss === 'Pending review' && num(r) % 3 === 0) c.push({ id: `c${r.id}`, key: 'edu', text: 'GPA updated after the transcript — thanks.', notify: true, by: 'Saeed Gamal', at: ago(6), resolved: true });
    COMMENTS.set(r.id, c);
  }
  return c;
}
export function setComments(r: SaRec, c: Comment[]) { COMMENTS.set(r.id, c); bump(); }
export const openComments = (r: SaRec, key?: string) => commentsOf(r).filter((c) => !c.resolved && (!key || c.key === key));

/* ---------- the agency's decision on the application (kept for the session) */
export type Decision = Pick<Person, 'status' | 'reviewBy' | 'reviewAt' | 'rejWhy' | 'rejNote'>;
const DECIDED = new Map<string, Decision>();
export const decide = (studentId: string, d: Decision | undefined) => { if (d) DECIDED.set(studentId, d); else DECIDED.delete(studentId); bump(); };
export const decisionOf = (studentId: string) => DECIDED.get(studentId);

/** The lead records the prototype makes on first open (`sa-lead-seq`, extract-sa-lead-seq.py): the n-th student with no lead opened in a session gets the n-th record. */
type LeadSeq = { status: string; rank: string; card: Partial<LeadCardsData> }[];
const LAZY = new Map<string, number>();

/** The person with the lead record the prototype would have made for them now (students who have a lead keep it). */
export function useLeadRecord(person: Person | undefined, studentId: string | undefined): Person | undefined {
  const lazy = !!person?.lead.id.startsWith('LSA');
  const seq = useResource('sa-lead-seq' as ResourceKey, { enabled: lazy }).data as unknown as LeadSeq | undefined;
  return useMemo(() => {
    if (!person || !studentId || !lazy) return person;
    if (!seq) return undefined;
    if (!LAZY.has(studentId)) LAZY.set(studentId, LAZY.size);
    const k = LAZY.get(studentId)!, x = seq[k % seq.length]!;
    const own = person.card as unknown as Record<string, unknown>;
    return { ...person, lead: { id: `LSA${1500 + k}`, status: x.status, rank: x.rank }, card: { email: own.email, phone: own.phone, programs: own.programs, enrolledIn: own.enrolledIn, majors: own.majors, ...x.card } as Person['card'] };
  }, [person, studentId, lazy, seq]);
}
