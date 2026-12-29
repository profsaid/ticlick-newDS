/** Which Cultural Exchange application review is open, and the answers and comments written there in this session (prototype `__ceRv`, note 48). */
import { useSyncExternalStore } from 'react';
import type { ReviewComment } from './ReviewPage';

export interface CeReviewRequest { program: string; id: string }
let open: CeReviewRequest | null = null;
let version = 0;
const subs = new Set<() => void>();
const emit = () => { version += 1; subs.forEach((f) => f()); };
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const openCeReview = (program: string, id: string) => { open = { program, id }; emit(); };
export const closeCeReview = () => { open = null; emit(); };
export const useCeReview = () => { useSyncExternalStore(subscribe, () => version); return open; };

const answers = new Map<string, Record<string, string>>();
const comments = new Map<string, ReviewComment[]>();
export const ceAnswers = (k: string) => answers.get(k) ?? {};
export const setCeAnswers = (k: string, v: Record<string, string>) => { answers.set(k, v); emit(); };
/** The comments of one application; a returned one starts with the sample comment (prototype `cm0`). */
export function ceComments(k: string, first: () => ReviewComment[]) {
  let c = comments.get(k);
  if (!c) { c = first(); comments.set(k, c); }
  return c;
}
export const setCeComments = (k: string, v: ReviewComment[]) => { comments.set(k, v); emit(); };
