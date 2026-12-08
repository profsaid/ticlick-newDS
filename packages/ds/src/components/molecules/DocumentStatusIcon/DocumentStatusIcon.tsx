import type { ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';

/** Document status shown by a document cell. */
export type DocStatus = 'Approved' | 'Pending' | 'Rejected' | 'Notified' | 'Not uploaded' | 'Sent' | 'Opened' | 'Downloaded' | 'Visible' | 'Internal';

/** Pill classes and glyph colour per status (prototype `DOC_PILL`; the third entry is the glyph kind). Colours are tokens. */
export const DOC_PILL: Record<DocStatus, [string, string, DocGlyphKind]> = {
  Approved: ['bg-green-100 text-green-700', 'var(--raw-057a55)', 'tick'],
  Pending: ['bg-yellow-100 text-yellow-800', 'var(--raw-8e4b10)', 'clock'],
  Rejected: ['bg-red-100 text-red-600', 'var(--c-red-600)', 'x'],
  Sent: ['bg-blue-100 text-blue-700', 'var(--c-blue-700)', 'dot'],
  Notified: ['bg-blue-100 text-blue-700', 'var(--c-blue-700)', 'dot'],
  'Not uploaded': ['border border-dashed border-grey-300 text-grey-500', 'var(--c-grey-500)', 'none'],
  Opened: ['bg-primary-100 text-primary-1000', 'var(--c-primary-1000)', 'dot'],
  Downloaded: ['bg-teal-100 text-teal-700', 'var(--raw-036672)', 'tick'],
  Visible: ['bg-green-100 text-green-700', 'var(--raw-057a55)', 'eye'],
  Internal: ['bg-grey-100 text-grey-700', 'var(--raw-4b4063)', 'lock'],
};

/** Icon-only cell: background class, glyph colour and glyph kind per status (prototype `DOC_ICO`). */
export const DOC_ICO: Record<DocStatus, [string, string, DocGlyphKind]> = {
  Approved: ['bg-green-100', 'var(--raw-057a55)', 'tick'],
  Pending: ['bg-yellow-100', 'var(--raw-8e4b10)', 'clock'],
  Rejected: ['bg-red-100', 'var(--c-red-600)', 'x'],
  Notified: ['bg-blue-100', 'var(--c-blue-700)', 'bell'],
  'Not uploaded': ['border border-dashed border-grey-300 bg-white', 'var(--c-grey-500)', 'dash'],
  Sent: ['bg-blue-100', 'var(--c-blue-700)', 'bell'],
  Opened: ['bg-primary-100', 'var(--c-primary-1000)', 'eye'],
  Downloaded: ['bg-teal-100', 'var(--raw-036672)', 'tick'],
  Visible: ['bg-green-100', 'var(--raw-057a55)', 'eye'],
  Internal: ['bg-grey-100', 'var(--raw-4b4063)', 'lock'],
};

export type DocGlyphKind = 'eye' | 'lock' | 'tick' | 'x' | 'clock' | 'dot' | 'bell' | 'dash' | 'none';

export interface DocGlyphProps {
  /** Glyph kind. `none` draws a dot like the prototype's fallback. */
  kind: DocGlyphKind;
  /** Colour (token). */
  color: string;
  /** Size in px. 12 in pills, 16 in the icon-only cell, 18 on row actions. */
  size?: number;
}

/** Small status glyph (prototype `docGlyph` / `docIcoG`). */
export function DocGlyph({ kind, color, size = 12 }: DocGlyphProps) {
  const s = { width: size, height: size, fill: 'none', stroke: color, strokeLinecap: 'round' as const, 'aria-hidden': true };
  if (kind === 'eye') return <svg {...s} viewBox="0 0 24 24" strokeWidth="2" strokeLinejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>;
  if (kind === 'lock') return <svg {...s} viewBox="0 0 24 24" strokeWidth="2" strokeLinejoin="round"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>;
  if (kind === 'tick') return <svg {...s} viewBox="0 0 16 16" strokeWidth="2.2" strokeLinejoin="round"><path d="M3.5 8.5l3 3 6-7" /></svg>;
  if (kind === 'x') return <svg {...s} viewBox="0 0 16 16" strokeWidth="2.2"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" /></svg>;
  if (kind === 'clock') return <svg {...s} viewBox="0 0 16 16" strokeWidth="1.8"><circle cx="8" cy="8" r="5.5" /><path d="M8 5v3.2l2 1.3" /></svg>;
  if (kind === 'bell') return <svg {...s} viewBox="0 0 24 24" strokeWidth="1.8" strokeLinejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M10.3 20a2 2 0 0 0 3.4 0" /></svg>;
  if (kind === 'dash') return <svg {...s} viewBox="0 0 16 16" strokeWidth="2"><path d="M5 8h6" /></svg>;
  return <span className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />;
}

export interface DocumentStatusIconProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Document name, for the accessible name. */
  doc: string;
  /** Status. `Not sent` is shown as `Not uploaded` by the host. */
  status: DocStatus;
  /** Tooltip text. Default: the status, `Rejected · <reason>` or `Approved · <date>` when those are given. */
  tip?: string;
  /** Rejection reason (tooltip only). */
  why?: string;
  /** Approval date (tooltip only). */
  at?: string;
}

/**
 * Icon-only document cell (prototype `docCell`, note r of 2 Dec): tick approved, x rejected, clock pending, bell notified, dashed dash not uploaded.
 * Hover shows the status as a tooltip; click opens the details pop-up (`DocumentInfoPopover`).
 */
export function DocumentStatusIcon({ doc, status, tip, why, at, className, ...rest }: DocumentStatusIconProps) {
  const [bg, c, g] = DOC_ICO[status] ?? ['bg-grey-100', 'var(--c-grey-700)', 'dash'];
  const t = tip ?? (status === 'Rejected' && why ? `Rejected · ${why}` : status === 'Approved' && at ? `Approved · ${at}` : status);
  return (
    <button type="button" className={clsx('doc-ico', bg, className)} data-tip={t} aria-label={`${doc}: ${status}. Show details`} aria-haspopup="dialog" aria-expanded="false" {...rest}>
      <DocGlyph kind={g} color={c} size={16} />
    </button>
  );
}
