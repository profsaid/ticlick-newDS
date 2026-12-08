import { cloneElement, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { FocusEvent, MouseEvent, ReactElement, Ref } from 'react';
import { createPortal } from 'react-dom';
import { clsx } from 'clsx';

interface TipChild {
  ref?: Ref<HTMLElement>;
  onMouseEnter?: (e: MouseEvent<HTMLElement>) => void;
  onMouseLeave?: (e: MouseEvent<HTMLElement>) => void;
  onFocus?: (e: FocusEvent<HTMLElement>) => void;
  onBlur?: (e: FocusEvent<HTMLElement>) => void;
  onMouseDown?: (e: MouseEvent<HTMLElement>) => void;
  'aria-describedby'?: string;
  'data-tip'?: string;
}

export interface TooltipProps {
  /** Tooltip text. Line breaks are kept (`white-space: pre-line`). Max width 260 px. */
  content: string;
  /** The element the tooltip belongs to: an icon button, a state icon / dot, or a truncated value. */
  children: ReactElement<TipChild>;
  /** Wait before showing on hover, in ms. Focus shows at once. The prototype uses 350. */
  delay?: number;
  /** Truncated-value mode: only show when the child's text is cut (`scrollWidth > clientWidth`). */
  onlyWhenTruncated?: boolean;
  /** Controlled: force the tooltip open or closed (used by stories / docs). Leave undefined for hover and focus. */
  open?: boolean;
}

let uid = 0;

/**
 * The prototype's one tooltip: a dark 12 px bubble (`.ttip`) drawn above the element, centred, flipped below when there is no room.
 * Shows on hover (after 350 ms) and on keyboard focus; hides on leave, blur, mouse-down, scroll and Esc. The child gets `data-tip` and `aria-describedby`.
 */
export function Tooltip({ content, children, delay = 350, onlyWhenTruncated, open }: TooltipProps) {
  const [shown, setShown] = useState(false);
  const [pos, setPos] = useState<{ left: number; top: number }>({ left: 0, top: 0 });
  const target = useRef<HTMLElement | null>(null);
  const bubble = useRef<HTMLDivElement | null>(null);
  const timer = useRef<number>(0);
  const id = useRef(`ttip-${++uid}`);
  const visible = open ?? shown;

  const hide = useCallback(() => {
    window.clearTimeout(timer.current);
    setShown(false);
  }, []);

  const show = useCallback(() => {
    const el = target.current;
    if (!el || !el.isConnected) return;
    if (onlyWhenTruncated && el.scrollWidth <= el.clientWidth + 1) return;
    setShown(true);
  }, [onlyWhenTruncated]);

  const enter = (wait: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(show, wait);
  };

  // Place the bubble: above the element, centred, kept 8 px inside the window; below when it would leave the top.
  const place = useCallback(() => {
    const el = target.current;
    const b = bubble.current;
    if (!el || !b) return;
    const r = el.getBoundingClientRect();
    const w = b.offsetWidth;
    const h = b.offsetHeight;
    let top = r.top - h - 8;
    if (top < 8) top = r.bottom + 8;
    setPos({ left: Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2)), top });
  }, []);
  useLayoutEffect(() => {
    if (visible) place();
  }, [visible, content, place]);
  // The web font may arrive after the first measure (the bubble is wider then): place again once fonts are ready.
  useEffect(() => {
    if (!visible) return;
    let live = true;
    document.fonts?.ready.then(() => live && place());
    return () => { live = false; };
  }, [visible, place]);

  useEffect(() => {
    if (!shown) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && hide();
    document.addEventListener('keydown', onKey);
    document.addEventListener('scroll', hide, true);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('scroll', hide, true);
    };
  }, [shown, hide]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const c = children.props;
  const child = cloneElement(children, {
    ref: (n: HTMLElement | null) => {
      target.current = n;
      const r = c.ref;
      if (typeof r === 'function') r(n);
      else if (r) (r as { current: HTMLElement | null }).current = n;
    },
    'data-tip': content,
    'aria-describedby': visible ? id.current : c['aria-describedby'],
    onMouseEnter: (e: MouseEvent<HTMLElement>) => { c.onMouseEnter?.(e); enter(delay); },
    onMouseLeave: (e: MouseEvent<HTMLElement>) => { c.onMouseLeave?.(e); hide(); },
    onFocus: (e: FocusEvent<HTMLElement>) => { c.onFocus?.(e); enter(0); },
    onBlur: (e: FocusEvent<HTMLElement>) => { c.onBlur?.(e); hide(); },
    onMouseDown: (e: MouseEvent<HTMLElement>) => { c.onMouseDown?.(e); hide(); },
  });

  return (
    <>
      {child}
      {typeof document !== 'undefined' &&
        createPortal(
          <div ref={bubble} id={id.current} role="tooltip" className={clsx('ttip', visible && 'on')} style={{ left: pos.left, top: pos.top }}>
            {content}
          </div>,
          document.body,
        )}
    </>
  );
}
