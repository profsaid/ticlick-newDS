import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Tooltip } from '@/components/atoms/Tooltip';

/** Status of a document of a participant. */
export type DocumentStatus = 'Approved' | 'Pending' | 'Rejected' | 'Notified' | 'Not uploaded' | 'Sent' | 'Opened' | 'Downloaded' | 'Visible' | 'Internal';

type Glyph = 'tick' | 'clock' | 'x' | 'bell' | 'dash' | 'eye' | 'lock';
const R = (v: string) => `var(--raw-${v})`;
/** Background, glyph colour and glyph per status (prototype `DOC_ICO`). */
const DOC_ICO: Record<DocumentStatus, [string, string, Glyph]> = {
  Approved: ['bg-green-100', R('057a55'), 'tick'],
  Pending: ['bg-yellow-100', R('8e4b10'), 'clock'],
  Rejected: ['bg-red-100', 'var(--c-red-600)', 'x'],
  Notified: ['bg-blue-100', 'var(--c-blue-700)', 'bell'],
  'Not uploaded': ['border border-dashed border-grey-300 bg-white', 'var(--c-grey-500)', 'dash'],
  Sent: ['bg-blue-100', 'var(--c-blue-700)', 'bell'],
  Opened: ['bg-primary-100', 'var(--c-primary-1000)', 'eye'],
  Downloaded: ['bg-teal-100', R('036672'), 'tick'],
  Visible: ['bg-green-100', R('057a55'), 'eye'],
  Internal: ['bg-grey-100', R('4b4063'), 'lock'],
};

const glyph = (g: Glyph, c: string): ReactNode => {
  switch (g) {
    case 'bell': return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M10.3 20a2 2 0 0 0 3.4 0" /></svg>;
    case 'dash': return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 8h6" /></svg>;
    case 'eye': return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>;
    case 'lock': return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>;
    case 'tick': return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg>;
    case 'x': return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" /></svg>;
    default: return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="8" cy="8" r="5.5" /><path d="M8 5v3.2l2 1.3" /></svg>;
  }
};

export interface DocumentCellProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Document name, for the aria-label ("Passport: Approved"). */
  document: string;
  /** Status. `Not sent` is the same as `Not uploaded`. */
  status: DocumentStatus | 'Not sent';
  /** The participant was reminded: a not-uploaded document shows as Notified (participant view only). */
  reminded?: boolean;
  /** Admin view: a reminder does not change the icon. */
  admin?: boolean;
  /** Rejected: the reason, shown in the tooltip. */
  reason?: string;
  /** Approved: when, shown in the tooltip (e.g. `12 Nov 2026`). */
  approvedAt?: string;
  /** The details pop-up is open. */
  open?: boolean;
}

/**
 * Document cell (prototype `docCell`): an icon-only 28 px circle. Tick = approved, x = rejected, clock = pending, bell = notified / sent,
 * dashed dash = not uploaded. Hover = status tooltip, click = the details pop-up.
 */
export function DocumentCell({ document: doc, status, reminded, admin, reason, approvedAt, open = false, className, type = 'button', ...rest }: DocumentCellProps) {
  let s: DocumentStatus = status === 'Not sent' ? 'Not uploaded' : status;
  if (!admin && s === 'Not uploaded' && reminded) s = 'Notified';
  const [bg, c, g] = DOC_ICO[s];
  const tip = s === 'Rejected' && reason ? `Rejected · ${reason}` : s === 'Approved' && approvedAt ? `Approved · ${approvedAt}` : s;
  return (
    <Tooltip content={tip}>
      <button type={type} className={clsx('doc-ico', bg, className)} aria-haspopup="dialog" aria-expanded={open} aria-label={`${doc}: ${s}. Show details`} {...rest}>{glyph(g, c)}</button>
    </Tooltip>
  );
}
