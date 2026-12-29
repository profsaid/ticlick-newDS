import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';

/** Colour pairs the prototype uses on `.pill`, `.fc-pill` and the status palettes (`SST`, `PRI`, `FU_CLS`, `APP_ST`, `LABELS`). */
export const TAG_TONES = {
  primary: 'bg-primary-100 text-primary-1000',
  secondary: 'bg-secondary-100 text-secondary-1100',
  grey: 'bg-grey-100 text-grey-700',
  blue: 'bg-blue-100 text-blue-700',
  /** Active · Paid · Approved · Offer (green-500 text). */
  green: 'bg-green-100 text-green-500',
  /** Confirmed · Completed · Approve (green-700 text). */
  'green-dark': 'bg-green-100 text-green-700',
  yellow: 'bg-yellow-100 text-yellow-800',
  red: 'bg-red-100 text-red-600',
  pink: 'bg-pink-100 text-pink-700',
  teal: 'bg-teal-100 text-teal-700',
  /** White with a primary-200 border. */
  outline: 'bg-white text-grey-700 border border-primary-200',
} as const;

export type TagTone = keyof typeof TAG_TONES;

/** Pill sizes the prototype uses: height / horizontal padding / font size. `md` is the bare `.pill` (28 px, 12 px). */
export const TAG_SIZES = {
  /** `!h-5 !px-1.5 !text-[11px]` */
  xs: '!h-5 !px-1.5 !text-[11px]',
  /** `!h-6 !px-2 !text-[11px]` */
  sm: '!h-6 !px-2 !text-[11px]',
  md: '',
  /** `!h-8 !px-3 !text-sm` (count chips). */
  lg: '!h-8 !px-3 !text-sm',
} as const;

export type TagSize = keyof typeof TAG_SIZES;

/** Status wording to tone, from the prototype's `SST` palette after its later `Object.assign` overrides (`stC(value)`). */
export const STATUS_TONES: Record<string, TagTone> = {
  Shortlisted: 'grey', Preparing: 'yellow', 'Offer received': 'secondary', 'Offer accepted': 'primary', Confirmed: 'green-dark', Active: 'green',
  Draft: 'grey', Closed: 'red', Submitted: 'blue', 'Under review': 'yellow', Offer: 'green', Rejected: 'red', Enrolled: 'primary', Connected: 'green',
  Pending: 'yellow', Approved: 'green', Others: 'grey', 'Partially Paid': 'secondary', Open: 'grey', Paid: 'green', Overdue: 'red', Upcoming: 'secondary',
  'In progress': 'blue', Delivered: 'green', Failed: 'red', Read: 'primary', Scheduled: 'secondary', Unpaid: 'red', Inactive: 'grey', Available: 'green',
  Full: 'grey', Earned: 'green', 'Pending payout': 'secondary', Published: 'green',
};

/** Priority wording to tone (prototype `PRI`). */
export const PRIORITY_TONES: Record<string, TagTone> = { Urgent: 'red', High: 'secondary', Medium: 'yellow', Low: 'grey' };

/** Follow-up state to tone (prototype `FU_CLS`). */
export const FOLLOW_UP_TONES: Record<string, TagTone> = { Overdue: 'red', Today: 'yellow', Upcoming: 'blue', Completed: 'green-dark' };

/** Application status to tone (prototype `APP_ST`). */
export const APPLICATION_STATUS_TONES: Record<string, TagTone> = {
  'Waiting screening': 'grey', 'In progress': 'primary', 'Under review': 'secondary', Returned: 'red', 'Approved by partner': 'blue', 'Returned to partner': 'yellow', Approved: 'green-dark', Withdraw: 'red', Archive: 'grey',
};

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  /** Colour pair. */
  tone?: TagTone;
  /** Height / padding / font size. */
  size?: TagSize;
  /** Content: text, an `Icon`, or both. */
  children?: ReactNode;
}

/** Rounded status / count pill (prototype `.pill`). */
export function Tag({ tone = 'primary', size = 'md', className, children, ...rest }: TagProps) {
  return (
    <span className={clsx('pill', TAG_SIZES[size], TAG_TONES[tone], className)} {...rest}>
      {children}
    </span>
  );
}

/** Label colours the admin can create (prototype `LBL_SW`) and the ink the prototype picks for each (`lblInk`: dark on light swatches). */
export const LABEL_SWATCHES: { color: string; ink: string }[] = [
  { color: 'var(--raw-f04438)', ink: 'var(--c-white)' },
  { color: 'var(--raw-f97316)', ink: 'var(--c-white)' },
  { color: 'var(--raw-fbbf24)', ink: 'var(--raw-1f1235)' },
  { color: 'var(--c-green-500)', ink: 'var(--c-white)' },
  { color: 'var(--raw-14b8a6)', ink: 'var(--c-white)' },
  { color: 'var(--raw-0ea5e9)', ink: 'var(--c-white)' },
  { color: 'var(--raw-6366f1)', ink: 'var(--c-white)' },
  { color: 'var(--raw-8b5cf6)', ink: 'var(--c-white)' },
  { color: 'var(--raw-ec4899)', ink: 'var(--c-white)' },
  { color: 'var(--raw-22c55e)', ink: 'var(--c-white)' },
  { color: 'var(--raw-f43f5e)', ink: 'var(--c-white)' },
  { color: 'var(--raw-fb7185)', ink: 'var(--raw-1f1235)' },
  { color: 'var(--raw-3b82f6)', ink: 'var(--c-white)' },
  { color: 'var(--raw-06b6d4)', ink: 'var(--c-white)' },
];

export interface LabelTagProps extends HTMLAttributes<HTMLSpanElement> {
  /** Label text. */
  label: string;
  /** Colour pair of a default label (Design, VIP, Urgent …). Ignored when `swatch` is set. */
  tone?: TagTone;
  /** Index into `LABEL_SWATCHES` for a label the admin created with their own colour. */
  swatch?: number;
  /** Shrinks inside a narrow cell (`fc-shrink`, max 140 px). */
  shrink?: boolean;
  /** Adds the full text as a tooltip (the prototype does it for labels longer than 34 characters). */
  tip?: string;
}

/** Square-ish 24 px label chip of the editable cells (prototype `.fc-pill`). */
export function LabelTag({ label, tone = 'grey', swatch, shrink, tip, className, style, ...rest }: LabelTagProps) {
  const sw = swatch === undefined ? undefined : LABEL_SWATCHES[swatch];
  return (
    <span
      className={clsx('fc-pill', shrink && 'fc-shrink', !sw && TAG_TONES[tone], className)}
      style={sw ? { background: sw.color, color: sw.ink, ...style } : style}
      data-tip={tip}
      {...rest}
    >
      <span className="truncate">{label}</span>
    </span>
  );
}

export interface ParticipantStatusProps {
  /** Status wording, e.g. `Withdrawal`. */
  status: string;
  /** Red text (the prototype uses it for `Withdrawal`). */
  danger?: boolean;
  /** Card variant: no left margin, padding or divider (`kbc-pstat`). */
  inCard?: boolean;
}

/** Participant status next to a name: dot + text behind a divider (prototype `.pstat`). */
export function ParticipantStatus({ status, danger, inCard }: ParticipantStatusProps) {
  return (
    <span className={clsx('pstat', inCard && 'kbc-pstat', danger && 'is-red')} title={`Participant status: ${status}`}>
      <i aria-hidden="true" />
      {status}
    </span>
  );
}
