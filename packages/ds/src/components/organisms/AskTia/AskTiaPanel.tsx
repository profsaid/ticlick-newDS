import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode, Ref } from 'react';
import { clsx } from 'clsx';
import './AskTia.css';
import { TiaIcons as I } from './icons';

/** Width limits of the column (prototype `DEF_W / MIN_W / MIN_MAIN`): default 396, never narrower than 340, and the page keeps at least 820 px. */
export const TIA_DEFAULT_WIDTH = 396;
export const TIA_MIN_WIDTH = 340;
export const TIA_MIN_PAGE = 820;
const TIA_MAX_WIDTH = 640;

/** Widest the column may be right now: the window minus the side menu minus 820 px for the page (never below the minimum). */
export function tiaMaxWidth(sideMenuWidth: number) {
  if (window.innerWidth <= TIA_NARROW) return Math.max(TIA_MIN_WIDTH, Math.min(TIA_MAX_WIDTH, window.innerWidth - 24));
  return Math.max(TIA_MIN_WIDTH, Math.min(TIA_MAX_WIDTH, window.innerWidth - sideMenuWidth - TIA_MIN_PAGE));
}
const sideWidth = () => document.getElementById('sidemenu')?.getBoundingClientRect().width || 264;
/** Under this window width the column floats over the page (prototype `NARROW`). */
export const TIA_NARROW = 1100;
const rm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A short message pinned under the header for 1.8 s ("Listening for “Hey Tia”"). Returns the text and a function to show one. */
export function useTiaHint(): [string | null, (text: string) => void] {
  const [hint, setHint] = useState<string | null>(null);
  const t = useRef(0);
  const show = useCallback((text: string) => { window.clearTimeout(t.current); setHint(text); t.current = window.setTimeout(() => setHint(null), 1800); }, []);
  useEffect(() => () => window.clearTimeout(t.current), []);
  return [hint, show];
}

export interface AskTiaPanelProps {
  /** Width the user chose (px). The column draws it clamped to the limits above. Default 396. */
  width?: number;
  /** Width changed by drag, arrow keys, Home or double click. `persist` is true when it should be remembered (always, as in the prototype). */
  onWidthChange?: (width: number, persist: boolean) => void;
  /** Tia is working: the travelling light runs on the divider and the composer's border speeds up. */
  busy?: boolean;
  /** Which stage of the work (`searching` runs the light faster, `asking` slower). */
  phase?: 'thinking' | 'searching' | 'asking' | 'typing' | 'doing' | null;
  /** The header (`TiaHeader`). */
  header: ReactNode;
  /** The footer (`TiaComposer`). */
  footer: ReactNode;
  /** Scrolling body. */
  children?: ReactNode;
  bodyRef?: Ref<HTMLDivElement>;
  /** Short message under the header (`useTiaHint`). */
  hint?: string | null;
  /** The column's own error pulse (kept for the prototype's `pan.err`). */
  error?: boolean;
  /** Key of the view being shown (`empty`, `chat`, `history`, `kb` …). When it changes the panel animates: a menu view rises from the bottom over the dimmed chat, going back slides it down, inside the menu the views cross-fade. */
  viewKey?: string;
  /** The view is a "menu sheet" (history, Settings, Knowledge Base …) — the chat sits dimmed behind it and there is no composer. */
  sheet?: boolean;
  /** Extra class on the scrolling body (`kbdv` for a Knowledge Base detail). */
  bodyClassName?: string;
  /** The light around the Tia box (`TiaGlow`). */
  glow?: ReactNode;
  /** Screen narrower than 1100 px: the column floats over the page with a dim instead of docking. Default: follows the window. */
  overlay?: boolean;
  /** The dim behind the floating column was clicked. */
  onScrim?: () => void;
  /** Anything that sits over the panel (a dialog, the "Hey Tia" tip). */
  overlayContent?: ReactNode;
  className?: string;
}

/**
 * The Ask Tia column: full height, 396 px by default, with the divider on its left edge as the resize handle.
 * Drag to resize, double-click to reset, arrow keys / Home with the handle focused. A tooltip card lists the gestures after 350 ms of hovering.
 */
export function AskTiaPanel({ width = TIA_DEFAULT_WIDTH, onWidthChange, busy, phase, header, footer, children, bodyRef, hint, error, viewKey, sheet = false, bodyClassName, glow, overlay, onScrim, overlayContent, className }: AskTiaPanelProps) {
  const [, force] = useState(0);
  useEffect(() => { const f = () => force((n) => n + 1); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  const ov = overlay ?? window.innerWidth <= TIA_NARROW;

  /* ---- view transitions (prototype `draw()`): the old view is cloned before React swaps it, the clone animates away on top ---- */
  const panEl = useRef<HTMLDivElement>(null);
  const bodyEl = useRef<HTMLDivElement | null>(null);
  const setBodyEl = useCallback((el: HTMLDivElement | null) => {
    bodyEl.current = el;
    if (typeof bodyRef === 'function') bodyRef(el); else if (bodyRef) (bodyRef as { current: HTMLDivElement | null }).current = el;
  }, [bodyRef]);
  const prevView = useRef<{ key: string; sheet: boolean } | null>(null);
  const snapRef = useRef<{ el: HTMLElement; scroll: number; from: boolean; to: boolean; foot: boolean } | null>(null);
  if (viewKey !== undefined && prevView.current && prevView.current.key !== viewKey && !rm() && panEl.current && bodyEl.current) {
    const from = prevView.current.sheet, to = sheet;
    if (from || to) snapRef.current = tzSnap(panEl.current, bodyEl.current, !from && to, from, to);
  }
  useLayoutEffect(() => {
    const pan = panEl.current, body = bodyEl.current, snap = snapRef.current;
    snapRef.current = null;
    prevView.current = { key: viewKey ?? '', sheet };
    if (!snap || !pan || !body) return;
    const { el, from, to } = snap;
    pan.appendChild(el);
    const sb = el.querySelector<HTMLElement>('.tx-body, .tz-body'); if (sb) sb.scrollTop = snap.scroll;
    const th = pan.querySelector('.tx-th');
    const hb = th?.querySelector<HTMLElement>('.tx-hb');
    if (hb && from !== to) { hb.classList.remove('tz-ic'); void hb.offsetWidth; hb.classList.add('tz-ic'); }
    const t2 = th?.querySelector<HTMLElement>('h2');
    if (t2) { t2.classList.remove('tz-t'); void t2.offsetWidth; t2.classList.add('tz-t'); }
    if (!from && to) { /* open: the chat stays behind and dims, the sheet rises from the bottom */
      el.classList.add('tz-behind'); body.classList.add('tz-up'); tzEnd(el, 330);
      body.addEventListener('animationend', () => body.classList.remove('tz-up'), { once: true });
    } else if (from && !to) { /* back: the sheet slides down off the panel, the chat comes back from the dim */
      el.classList.add('tz-down');
      const w = tzLayer('tz-wash', tzRect(pan, body, true), null); pan.appendChild(w); tzEnd(w, 360); tzEnd(el, 360);
    } else { /* inside the sheet: cross-fade in place */
      el.classList.add('tz-xout'); body.classList.add('tz-xin'); tzEnd(el, 260);
      body.addEventListener('animationend', () => body.classList.remove('tz-xin'), { once: true });
    }
  }, [viewKey, sheet]);
  const max = tiaMaxWidth(sideWidth());
  const clamp = (w: number) => Math.round(Math.max(TIA_MIN_WIDTH, Math.min(max, w)));
  const w = clamp(width);

  const [dragging, setDragging] = useState(false);
  const [tip, setTip] = useState(false);
  const drag = useRef<{ x: number; w: number } | null>(null);
  const tipT = useRef(0);
  const lastY = useRef(0);
  const [ty, setTy] = useState<number>(0);
  const showTip = () => { setTy(Math.max(70, Math.min(window.innerHeight - 70, lastY.current || window.innerHeight / 2))); setTip(true); };
  const hideTip = () => { window.clearTimeout(tipT.current); setTip(false); };
  useEffect(() => () => window.clearTimeout(tipT.current), []);
  const set = (n: number) => onWidthChange?.(n, true);
  const end = () => { if (!drag.current) return; drag.current = null; setDragging(false); document.documentElement.classList.remove('tia-rz-on'); };
  useEffect(() => end, []);

  const onKey = (e: ReactKeyboardEvent) => {
    const st = e.shiftKey ? 64 : 16;
    if (e.key === 'ArrowLeft') { e.preventDefault(); set(clamp(width) + st); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); set(clamp(width) - st); }
    else if (e.key === 'Home') { e.preventDefault(); set(TIA_DEFAULT_WIDTH); }
  };

  return (
    <>
    {ov ? <div id="tiaScrim" onClick={onScrim} aria-hidden="true" /> : null}
    <aside
      id="tia" className={clsx('tia', busy && 'busy', error && 'err', dragging && 'rzing', ov && 'ov', className)} data-phase={phase || ''}
      style={{ ['--tw' as string]: `${w}px` }} aria-label="Tia, your AI assistant"
    >
      <div className={clsx('tx-pan', sheet && 'tz-sheet', busy && 'busy')} id="tiaPan" ref={panEl} data-phase={phase || ''}>
        <div className="tx-th" id="tiaTh">{header}</div>
        <div className={clsx('tx-body', bodyClassName)} id="tiaBody" ref={setBodyEl} role="log" aria-live="polite">{children}</div>
        {footer}
        {glow}
        {hint ? <div className="tx-hint" role="status">{hint}</div> : null}
      </div>
      {overlayContent}
      <div
        className="tx-rz" role="separator" aria-orientation="vertical" aria-label="Resize Tia" tabIndex={0}
        aria-valuemin={TIA_MIN_WIDTH} aria-valuemax={max} aria-valuenow={w}
        onPointerEnter={(e) => { lastY.current = e.clientY; if (drag.current) return; window.clearTimeout(tipT.current); tipT.current = window.setTimeout(showTip, 350); }}
        onPointerLeave={() => { if (!drag.current) hideTip(); }}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          hideTip();
          drag.current = { x: e.clientX, w };
          try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* no capture */ }
          setDragging(true);
          document.documentElement.classList.add('tia-rz-on');
          e.preventDefault();
        }}
        onPointerMove={(e) => { lastY.current = e.clientY; if (!drag.current) return; set(clamp(drag.current.w + (drag.current.x - e.clientX))); }}
        onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
        onDoubleClick={() => { hideTip(); set(TIA_DEFAULT_WIDTH); }}
        onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) { lastY.current = window.innerHeight / 2; showTip(); } }}
        onBlur={hideTip} onKeyDown={onKey}
      >
        <span className="tx-lt" />
        <div className={clsx('tx-rztip', tip && 'on')} style={{ ['--ty' as string]: `${ty}px` }} role="tooltip">
          <div>Close <kbd>Esc</kbd></div><div>Resize <kbd>Drag</kbd></div><div>Reset <kbd>Double Click</kbd></div>
        </div>
      </div>
    </aside>
    </>
  );
}

function tzRect(pan: HTMLElement, body: HTMLElement, withFoot: boolean) {
  const p = pan.getBoundingClientRect(), r = body.getBoundingClientRect();
  return { l: r.left - p.left, t: r.top - p.top, w: r.width, h: (withFoot ? p.bottom : r.bottom) - r.top };
}
function tzLayer(cls: string, R: { l: number; t: number; w: number; h: number }, html: string | null) {
  const g = document.createElement('div');
  g.className = cls; g.setAttribute('aria-hidden', 'true');
  g.style.cssText = `left:${R.l}px;top:${R.t}px;width:${R.w}px;height:${R.h}px`;
  if (html != null) g.innerHTML = html;
  return g;
}
/** A still copy of the body (and the composer) the way it looks right now. */
function tzSnap(pan: HTMLElement, body: HTMLElement, withFoot: boolean, from: boolean, to: boolean) {
  const g = tzLayer('tz-snap', tzRect(pan, body, withFoot), '');
  const b = body.cloneNode(true) as HTMLElement;
  b.removeAttribute('id'); b.classList.add('tz-body');
  b.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
  b.querySelectorAll('canvas').forEach((e) => e.remove());
  b.style.cssText = `height:${body.getBoundingClientRect().height}px;overflow:hidden;flex:none`;
  g.appendChild(b);
  if (withFoot) {
    const f = pan.querySelector('.tx-foot')?.cloneNode(true) as HTMLElement | undefined;
    if (f) { f.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id')); g.appendChild(f); }
  }
  g.querySelectorAll('input,textarea,button,select').forEach((e) => ((e as HTMLElement).tabIndex = -1));
  return { el: g, scroll: body.scrollTop, from, to, foot: withFoot };
}
const tzEnd = (el: HTMLElement, ms: number) => {
  let d = false;
  const go = () => { if (d) return; d = true; el.remove(); };
  el.addEventListener('animationend', (e) => { if (e.target === el) go(); });
  window.setTimeout(go, ms + 120);
};

export type TiaHeaderView = 'chat' | 'history' | 'sheet' | 'kb' | 'kbnew';
export interface TiaHeaderProps {
  /** `chat` = menu, title, new chat, close · `history` = back, "Chats", new chat, close · `sheet` (or `kb` / `kbnew`) = back, `title`, close. */
  view?: TiaHeaderView;
  /** Title of a `sheet` view ("Settings", "Knowledge Base", a base name). */
  title?: string;
  onHistory?: () => void;
  onBack?: () => void;
  onNewChat?: () => void;
  onClose?: () => void;
}

/** The 80 px header of the column (v1.9: no mic or voice buttons — they live in Settings). */
export function TiaHeader({ view = 'chat', title, onHistory, onBack, onNewChat, onClose }: TiaHeaderProps) {
  const close = <button type="button" className="tx-hb" id="tiaHClose" aria-label="Close Tia" title="Close (Esc)" onClick={onClose}>{I.close}</button>;
  if (view === 'sheet' || view === 'kb' || view === 'kbnew') {
    return (<><button key="back" type="button" className="tx-hb" id="tiaHBack" aria-label="Back" onClick={onBack}>{I.back}</button><h2>{title ?? (view === 'kb' ? 'Knowledge Base' : 'New Knowledge Base')}</h2>{close}</>);
  }
  if (view === 'history') {
    return (<>
      <button key="back-chat" type="button" className="tx-hb" id="tiaHBack" aria-label="Back to chat" onClick={onBack}>{I.back}</button><h2>Chats</h2>
      <button type="button" className="tx-hb" id="tiaHNew" aria-label="New chat" title="New chat" onClick={onNewChat}>{I.plus}</button>{close}
    </>);
  }
  return (<>
    <button key="menu" type="button" className="tx-hb" id="tiaHMenu" aria-label="Chat history" title="Chat history" onClick={onHistory}>{I.menu}</button>
    <h2>Tia - Your Ai Assistant</h2>
    <button type="button" className="tx-hb" id="tiaHNew" aria-label="New chat" title="New chat" onClick={onNewChat}>{I.plus}</button>
    {close}
  </>);
}
