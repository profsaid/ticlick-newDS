import type { CSSProperties } from 'react';

/** Per-program participant status (prototype `pstOf(r)`; default Active). */
export type ProgramStatus = 'Active' | 'Completed' | 'Exited';

export type ExitReasonId = 'canceled' | 'withdrawn' | 'visa' | 'other';

/** One exit reason with its sub-reasons (prototype `EXIT_R`; sub-reasons are Saeed's 7 Dec examples until the final list). */
export interface ExitReason {
  id: ExitReasonId;
  label: string;
  help: string;
  subs: string[];
  /** Other: the reason is typed. */
  text?: boolean;
}

/** Prototype `EXIT_R`. */
export const EXIT_REASONS: ExitReason[] = [
  { id: 'canceled', label: 'Canceled', help: 'Rejected by the placement, the partner or the agency.', subs: ['Rejected by the placement', 'Rejected by the partner', 'Rejected by the agency'] },
  { id: 'withdrawn', label: 'Withdrawn', help: 'The participant left the program.', subs: ['Student asked to withdraw', 'Stopped responding', "Didn't pay"] },
  { id: 'visa', label: 'Visa refused', help: 'The visa was refused. The participant can’t apply again.', subs: [] },
  { id: 'other', label: 'Other', help: 'Type the reason.', subs: [], text: true },
];

/** Prototype `exitR(id)`: unknown ids fall back to Other. */
export const exitReasonOf = (id?: string | null): ExitReason => EXIT_REASONS.find((x) => x.id === id) ?? EXIT_REASONS[3];

/** The record saved when a participant exits (`r.exit`). */
export interface ExitRecord {
  reason: ExitReasonId;
  /** Sub-reason (Canceled / Withdrawn). */
  sub?: string | null;
  /** Typed reason (Other). */
  other?: string;
  /** The reason as written, shown instead of the preset's name (Study Abroad exit reasons). */
  label?: string;
  note?: string;
  /** Date text, e.g. `24 Nov 2026`. */
  at?: string;
  /** Admin who did it. */
  by?: string;
}

/** The record saved when a participant completes (`r.done`). */
export interface DoneRecord { at: string; by: string }

/** A withdrawal request from the Student Portal (`r.wreq`). */
export interface WithdrawalRequest { at: string; why: string }

/** Prototype `exitTxt(r)`: "Withdrawn · Stopped responding", the typed text for Other, empty without a record. */
export function exitText(exit?: ExitRecord | null): string {
  if (!exit) return '';
  const R = exitReasonOf(exit.reason);
  return R.text ? (exit.other || 'Other') : R.label + (exit.sub ? ` · ${exit.sub}` : '');
}

/** Prototype `RM()`. */
export const reducedMotion = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---- icons: the `vx` outline icons added in v1.1.0 (not in the shared registry yet; paths = prototype `VX[...]`) ---- */
const PST_VX = {
  'arrow-right': ['M14.43 5.93L20.5 12L14.43 18.07', 'M3.5 12H20.33'],
  logout: ['M8.90 7.55C9.21 3.95 11.06 2.48 15.11 2.48H15.24C19.71 2.48 21.5 4.27 21.5 8.74V15.27C21.5 19.74 19.71 21.53 15.24 21.53H15.11C11.09 21.53 9.24 20.08 8.91 16.54', 'M15 12H3.62', 'M5.85 8.65L2.5 12L5.85 15.35'],
  'rotate-left': ['M9.11 5.08C9.98 4.82 10.94 4.65 12 4.65C16.79 4.65 20.67 8.53 20.67 13.32C20.67 18.11 16.79 21.99 12 21.99C7.21 21.99 3.33 18.11 3.33 13.32C3.33 11.54 3.87 9.88 4.79 8.5', 'M7.87 5.32L10.76 2', 'M7.87 5.32L11.24 7.78'],
  'tick-circle': ['M12 22C17.5 22 22 17.5 22 12C22 6.5 17.5 2 12 2C6.5 2 2 6.5 2 12C2 17.5 6.5 22 12 22Z', 'M7.75 12L10.58 14.83L16.25 9.17'],
  'archive-box': ['M19.5 10.22V19C19.5 21 19 22 16.5 22H7.5C5 22 4.5 21 4.5 19V10.22', 'M5 2H19C21 2 22 3 22 5V7C22 9 21 10 19 10H5C3 10 2 9 2 7V5C2 3 3 2 5 2Z', 'M10.18 14H13.82'],
  'archive-out': ['M19.5 10.22V19C19.5 21 19 22 16.5 22H7.5C5 22 4.5 21 4.5 19V10.22', 'M5 2H19C21 2 22 3 22 5V7C22 9 21 10 19 10H5C3 10 2 9 2 7V5C2 3 3 2 5 2Z', 'M12 18V13.5', 'M9.8 15.4L12 13.2L14.2 15.4'],
  'trash-x': ['M21 5.98C17.67 5.65 14.32 5.48 10.98 5.48C9 5.48 7.02 5.58 5.04 5.78L3 5.98', 'M8.5 4.97L8.72 3.66C8.88 2.71 9 2 10.69 2H13.31C15 2 15.13 2.75 15.28 3.67L15.5 4.97', 'M18.85 9.14L18.2 19.21C18.09 20.78 18 22 15.21 22H8.79C6 22 5.91 20.78 5.8 19.21L5.15 9.14', 'M10.33 16.5H13.66', 'M9.5 12.5H14.5'],
  'message-q': ['M8.5 19H8C4 19 2 18 2 13V8C2 4 4 2 8 2H16C20 2 22 4 22 8V13C22 17 20 19 16 19H15.5C15.19 19 14.89 19.15 14.7 19.4L13.2 21.4C12.54 22.28 11.46 22.28 10.8 21.4L9.3 19.4C9.14 19.18 8.77 19 8.5 19Z', 'M12 11.3V11.09C12 10.41 12.42 10.05 12.84 9.76C13.25 9.48 13.66 9.12 13.66 8.46C13.66 7.54 12.92 6.8 12 6.8C11.08 6.8 10.34 7.54 10.34 8.46', 'M11.995 13.75H12.004'],
} as const;
export type PstVxName = keyof typeof PST_VX;

/** Prototype `vx(name, size, colour)` for the status icons (outline 24 px, 1.5 stroke). */
export function PstIcon({ name, size = 16, color = 'currentColor' }: { name: PstVxName; size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round" data-ic={name} aria-hidden="true">
      {PST_VX[name].map((d, i) => <path key={i} d={d} strokeWidth={1.5} />)}
    </svg>
  );
}

/** Animated icon kinds (prototype `PST_ICP` keys): g complete · r exit · p back to active · n archive · no unarchive · d delete · m move. */
export type StatusIconKind = 'g' | 'r' | 'p' | 'n' | 'no' | 'd' | 'm';
const KIND_ICON: Record<StatusIconKind, PstVxName> = { g: 'tick-circle', r: 'logout', p: 'rotate-left', n: 'archive-box', no: 'archive-out', d: 'trash-x', m: 'arrow-right' };
const KIND_COLOR: Record<StatusIconKind, string> = {
  g: 'var(--c-green-500)', r: 'var(--c-red-600)', p: 'var(--c-primary-1000)', n: 'var(--c-grey-800)', no: 'var(--c-grey-800)', d: 'var(--c-red-600)', m: 'var(--c-primary-1000)',
};

/** Prototype `pstSvg(k, size)`: the status icon whose strokes draw in one after the other (`--d` delay 80 ms + 110 ms per stroke). `still` draws the final frame (no animation) for stories and compares. */
export function StatusAnimIcon({ kind, size = 28, still }: { kind: StatusIconKind; size?: number; still?: boolean }) {
  const stillStyle: CSSProperties = { animation: 'none', strokeDashoffset: 0 };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={KIND_COLOR[kind]} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PST_VX[KIND_ICON[kind]].map((d, i) => (
        <path key={i} d={d} pathLength={1} style={{ '--d': `${80 + i * 110}ms`, ...(still ? stillStyle : null) } as CSSProperties} />
      ))}
    </svg>
  );
}

/** Tile colour class + progress-bar colour per toast kind (prototype `PST_TOAST`). */
export type StatusToastKind = 'complete' | 'exit' | 'back' | 'arch' | 'unarch' | 'del' | 'move';
export const STATUS_TOAST: Record<StatusToastKind, { icon: StatusIconKind; tone: 'g' | 'r' | 'p' | 'n'; bar?: string }> = {
  complete: { icon: 'g', tone: 'g', bar: 'var(--c-green-500)' },
  exit: { icon: 'r', tone: 'r', bar: 'var(--c-red-600)' },
  back: { icon: 'p', tone: 'p' },
  arch: { icon: 'n', tone: 'n', bar: 'var(--c-grey-600)' },
  unarch: { icon: 'no', tone: 'n', bar: 'var(--c-grey-600)' },
  del: { icon: 'd', tone: 'r', bar: 'var(--c-red-600)' },
  /* 17 Dec: popups that move a record (prototype `TST.m`) */
  move: { icon: 'm', tone: 'p', bar: 'var(--c-primary-1000)' },
};

/* ---- sound (Web Audio, no file) — prototype `pstSnd(k)` ---- */
export type StatusSound = 'open' | 'exitOpen' | 'complete' | 'exit' | 'back';
let ctx: AudioContext | null = null;
const NOTES: Record<StatusSound, Array<[number, number, number, number]>> = {
  open: [[880, 0, 0.08, 0.035]],
  exitOpen: [[392, 0, 0.1, 0.035]],
  complete: [[523.25, 0, 0.16, 0.06], [783.99, 0.12, 0.26, 0.06]],
  exit: [[440, 0, 0.18, 0.05], [329.63, 0.14, 0.3, 0.05]],
  back: [[587.33, 0, 0.2, 0.05]],
};
/** Plays the short synthesized tones of the status flow (open: one high tick · exitOpen: low tick · complete: rising two notes · exit: falling two notes · back: one note). Never throws. */
export function playStatusSound(k: StatusSound): void {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const C = ctx || (ctx = new AC());
    if (C.state === 'suspended') void C.resume();
    const t0 = C.currentTime + 0.01;
    (NOTES[k] || []).forEach(([f, t, d, v]) => {
      const o = C.createOscillator();
      const g = C.createGain();
      o.type = k.startsWith('exit') ? 'triangle' : 'sine';
      o.frequency.setValueAtTime(f, t0 + t);
      g.gain.setValueAtTime(0, t0 + t);
      g.gain.linearRampToValueAtTime(v, t0 + t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + t + d);
      o.connect(g);
      g.connect(C.destination);
      o.start(t0 + t);
      o.stop(t0 + t + d + 0.03);
    });
  } catch { /* no audio */ }
}
