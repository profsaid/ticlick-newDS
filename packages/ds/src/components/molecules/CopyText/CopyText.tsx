import { useEffect, useState } from 'react';
import { clsx } from 'clsx';
import { Tooltip } from '@/components/atoms/Tooltip';

const CopyIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="8" y="8" width="12" height="12" rx="2.5" /><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8" />
  </svg>
);
const TickIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="var(--raw-057a55)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg>
);

export interface CopyTextProps {
  /** The text that is shown and copied. Empty or "—" shows "—" (as `cpTxt`). */
  value: string | string[] | null | undefined;
  /** What it is, e.g. "Email": builds the aria-label ("Copy email: …") and is passed to `onCopy` for the toast ("Email copied"). */
  label: string;
  /** `text` = the value itself is the button (`cpTxt`, tooltip "Copy", turns green for 0.9 s) · `button` = a small copy icon button beside the value (`cpBtn`, icon becomes a tick for 1.2 s). */
  variant?: 'text' | 'button';
  /** Force the copied look (stories / docs). */
  copied?: boolean;
  /** Force the "Copy" tooltip open (stories / docs). `text` variant. */
  tipOpen?: boolean;
  /** After the text was written to the clipboard. The host shows the "<label> copied" toast. */
  onCopy?: (text: string, label: string) => void;
  className?: string;
}

/** Copy on click: the value as a text button (tooltip "Copy"), or a small copy icon button. Click copies, shows the copied look, calls `onCopy`. */
export function CopyText({ value, label, variant = 'text', copied: copiedProp, tipOpen, onCopy, className }: CopyTextProps) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return undefined;
    const t = window.setTimeout(() => setDone(false), variant === 'text' ? 900 : 1200);
    return () => window.clearTimeout(t);
  }, [done, variant]);
  const v = Array.isArray(value) ? value.join(' ') : String(value ?? '').trim();
  if (!v || v === '—') return <>—</>;
  const copy = (e: { currentTarget: HTMLElement }) => {
    try { void navigator.clipboard?.writeText(v); } catch { /* clipboard unavailable */ }
    setDone(true);
    if (onCopy) onCopy(v, label);
    else e.currentTarget.dispatchEvent(new CustomEvent('tc:copied', { bubbles: true, detail: { label } })) /* the app toasts "<label> copied" */;
  };
  const on = copiedProp ?? done;
  if (variant === 'button') {
    return (
      <button type="button" className={clsx('cp-btn', className)} data-copy={v} data-cl={label} aria-label={`Copy ${label.toLowerCase()}`} title={`Copy ${label.toLowerCase()}`} onClick={copy}>
        <span className="cp-ico">{on ? <TickIcon /> : <CopyIcon />}</span>
      </button>
    );
  }
  return (
    <Tooltip content="Copy" open={tipOpen}>
      <button type="button" className={clsx('cp-txt', on && 'copied', className)} data-copy={v} data-cl={label} aria-label={`Copy ${label.toLowerCase()}: ${v}`} onClick={copy}>{v}</button>
    </Tooltip>
  );
}
