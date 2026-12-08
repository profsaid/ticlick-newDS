import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { clsx } from 'clsx';
import { useState } from 'react';

export interface TooltipProviderProps {
  /** The app (or story) the one global tooltip serves. Rendered as is. */
  children?: ReactNode;
  /** Wait before showing on hover, in ms. Keyboard focus shows at once. The prototype uses 350. */
  delay?: number;
}

const BUBBLE_ID = 'ttip';

/** Text for a hovered / focused element: `data-tip`, else the aria-label (or title) of an icon-only button / link. */
const textOf = (x: HTMLElement): string | null => {
  if (x.dataset.tip) return x.dataset.tip;
  if (!x.matches('button,a,[role=button],summary')) return null;
  if (x.closest('.fc-ed,.popover,.pop2,.fc') && !x.matches('.fc-pen')) return null;
  const hasText =
    [...x.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? '').trim()) ||
    [...x.querySelectorAll('span,b')].some((s) => (s.textContent ?? '').trim() && !s.closest('svg'));
  if (hasText) return null;
  if (x.title) {
    x.dataset.tipT = x.title;
    x.removeAttribute('title');
  }
  return x.getAttribute('aria-label') || x.dataset.tipT || null;
};

/** Truncated cell / text: the nearest ellipsised ancestor (max 4 levels) whose text is cut, else a cut table cell. */
const truncated = (t: EventTarget | null): HTMLElement | null => {
  const el = t as HTMLElement | null;
  if (!el || el.nodeType !== 1 || el.closest('input,textarea,[contenteditable],.ttip')) return null;
  let n: HTMLElement | null = el;
  for (let i = 0; n && n.nodeType === 1 && i < 4; i++, n = n.parentElement) {
    if (n.matches('td,body')) break;
    const cs = getComputedStyle(n);
    if ((cs.textOverflow === 'ellipsis' || n.classList.contains('truncate') || n.classList.contains('cell')) && n.scrollWidth > n.clientWidth + 1 && (n.textContent ?? '').trim()) return n;
  }
  const c = el.closest<HTMLElement>('.tbl td');
  return c && c.scrollWidth > c.clientWidth + 1 && !c.querySelector('input,button.fc-pen') ? c : null;
};

/**
 * The prototype's ONE global tooltip (`.ttip`, position fixed). Mount it once at the app root.
 * Shows on hover (after 350 ms) and on keyboard focus (at once) for: any element with `data-tip`, icon-only buttons / links (their aria-label),
 * and truncated text or table cells (the full value, line breaks joined with " · "). Hides on leave, blur, mouse-down, scroll and Esc.
 * The bubble sits above the element, centred, kept 8 px inside the window, below when there is no room above.
 */
export function TooltipProvider({ children, delay = 350 }: TooltipProviderProps) {
  const bubble = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const [on, setOn] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const T = bubble.current;
    if (!mounted || !T) return;
    let el: HTMLElement | null = null;
    let tm = 0;
    const hide = () => {
      window.clearTimeout(tm);
      setOn(false);
      if (el) {
        el.removeAttribute('aria-describedby');
        el = null;
      }
    };
    const show = (x: HTMLElement, txt: string) => {
      if (!x.isConnected) return;
      T.textContent = txt;
      setOn(true);
      const r = x.getBoundingClientRect();
      const w = T.offsetWidth;
      const h = T.offsetHeight;
      let top = r.top - h - 8;
      if (top < 8) top = r.bottom + 8;
      T.style.left = `${Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2))}px`;
      T.style.top = `${top}px`;
      x.setAttribute('aria-describedby', BUBBLE_ID);
    };
    const enter = (e: Event) => {
      const t = e.target as HTMLElement | null;
      const tn = !t?.closest?.('[data-tip]') && truncated(t);
      if (tn && tn !== el) {
        hide();
        el = tn;
        const txt = tn.innerText.replace(/\s*\n\s*/g, ' · ').trim();
        tm = window.setTimeout(() => show(tn, txt), delay);
        return;
      }
      const x = t?.closest?.<HTMLElement>('[data-tip],button,a,[role=button]');
      if (!x || x === el) return;
      const txt = textOf(x);
      if (!txt) return;
      hide();
      el = x;
      tm = window.setTimeout(() => show(x, txt), e.type === 'focusin' ? 0 : delay);
    };
    const out = (e: MouseEvent) => {
      if (el && !el.contains(e.relatedTarget as Node | null)) hide();
    };
    const key = (e: KeyboardEvent) => e.key === 'Escape' && hide();
    document.addEventListener('mouseover', enter);
    document.addEventListener('focusin', enter);
    document.addEventListener('mouseout', out);
    document.addEventListener('focusout', hide);
    document.addEventListener('mousedown', hide, true);
    document.addEventListener('scroll', hide, true);
    document.addEventListener('keydown', key);
    return () => {
      hide();
      document.removeEventListener('mouseover', enter);
      document.removeEventListener('focusin', enter);
      document.removeEventListener('mouseout', out);
      document.removeEventListener('focusout', hide);
      document.removeEventListener('mousedown', hide, true);
      document.removeEventListener('scroll', hide, true);
      document.removeEventListener('keydown', key);
    };
  }, [mounted, delay]);

  return (
    <>
      {children}
      {mounted && createPortal(<div ref={bubble} id={BUBBLE_ID} role="tooltip" className={clsx('ttip', on && 'on')} />, document.body)}
    </>
  );
}
