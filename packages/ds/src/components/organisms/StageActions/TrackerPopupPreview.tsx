import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';

/* Which radio group of a popup picks which outcome: option value → outcome. */
const OUTCOME_GROUP: Record<string, Record<string, string>> = {
  sd: { Offer: 'Accepted', Rejected: 'Rejected', Waitlisted: 'Waitlist', 'Interview requested': 'Interview Requested', 'More information requested': 'More Info Requested' },
  sdd: { Accepts: 'Accepts', Declines: 'Declines', 'Asks to defer': 'Asks to defer' },
  da: { 'Approved by school': 'Approved by school', 'Rejected by school': 'Rejected by school' },
};
const ON = ['border-primary-1000', 'bg-primary-100', 'text-primary-1000', 'font-medium'];
const OFF = ['border-primary-200', 'bg-white', 'text-grey-800'];

export interface TrackerPopupPreviewProps {
  /** Stage key of the action (`Offer`, `Deposit` …). */
  stage: string;
  outcome: string;
  onClose: () => void;
  /** A button that would save: nothing is saved in the preview. */
  onSave: () => void;
}

/** The popup the admin gets in the Tracker for a stage action, on a sample student (prototype `actPop`). Nothing is saved. */
export function TrackerPopupPreview({ stage, outcome, onClose, onSave }: TrackerPopupPreviewProps) {
  const [key, setKey] = useState(`${stage}|${outcome}`);
  const [html, setHtml] = useState('');
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let live = true;
    void import('./popupSnapshots').then((m) => { if (live) setHtml(m.POPUP_SNAPSHOTS[key] ?? ''); });
    return () => { live = false; };
  }, [key]);
  useEffect(() => { if (html) box.current?.querySelector<HTMLButtonElement>('.mfoot button:last-child')?.focus(); }, [html]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [onClose]);

  const click = (e: MouseEvent) => {
    const t = e.target as HTMLElement;
    if (t.classList.contains('overlay') || t.closest('[data-act="closeModal"]')) { onClose(); return; }
    const opt = t.closest<HTMLElement>('[data-act="uaOpt"]');
    if (opt) {
      const group = opt.closest<HTMLElement>('[data-radio]');
      const next = OUTCOME_GROUP[group?.dataset.ug ?? '']?.[opt.dataset.v ?? ''];
      if (next && `${stage}|${next}` !== key) { setKey(`${stage}|${next}`); return; }
      group?.querySelectorAll<HTMLElement>('[data-act="uaOpt"]').forEach((b) => {
        const on = b === opt;
        b.classList.remove(...(on ? OFF : ON));
        b.classList.add(...(on ? ON : OFF));
        b.setAttribute('aria-pressed', String(on));
        const dot = b.firstElementChild;
        if (dot?.classList.contains('rounded-full')) {
          dot.classList.toggle('border-primary-1000', on);
          dot.classList.toggle('border-grey-400', !on);
          dot.innerHTML = on ? '<span class="w-2 h-2 rounded-full bg-primary-1000"></span>' : '';
        }
      });
      return;
    }
    const btn = t.closest<HTMLButtonElement>('.mfoot button');
    if (!btn) return;
    const label = (btn.textContent ?? '').trim();
    if (/^(Cancel|Back|Close)$/.test(label)) onClose();
    else if (key.endsWith('|Interview Requested') && label.startsWith('Continue')) setKey('schedule');
    else onSave();
  };
  /* captured markup of our own prototype; no user input goes into it */
  return <div ref={box} className="contents" onClick={click} dangerouslySetInnerHTML={{ __html: html }} />;
}
