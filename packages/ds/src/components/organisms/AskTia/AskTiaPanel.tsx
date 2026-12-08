import { useCallback, useEffect, useRef, useState } from 'react';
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
  return Math.max(TIA_MIN_WIDTH, Math.min(TIA_MAX_WIDTH, window.innerWidth - sideMenuWidth - TIA_MIN_PAGE));
}
const sideWidth = () => document.getElementById('sidemenu')?.getBoundingClientRect().width || 264;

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
  className?: string;
}

/**
 * The Ask Tia column: full height, 396 px by default, with the divider on its left edge as the resize handle.
 * Drag to resize, double-click to reset, arrow keys / Home with the handle focused. A tooltip card lists the gestures after 350 ms of hovering.
 */
export function AskTiaPanel({ width = TIA_DEFAULT_WIDTH, onWidthChange, busy, phase, header, footer, children, bodyRef, hint, error, className }: AskTiaPanelProps) {
  const [, force] = useState(0);
  useEffect(() => { const f = () => force((n) => n + 1); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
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
    <aside
      id="tia" className={clsx('tia', busy && 'busy', error && 'err', dragging && 'rzing', className)} data-phase={phase || ''}
      style={{ ['--tw' as string]: `${w}px` }} aria-label="Tia, your AI assistant"
    >
      <div className="tx-pan" id="tiaPan">
        <div className="tx-th">{header}</div>
        <div className="tx-body" ref={bodyRef} role="log" aria-live="polite">{children}</div>
        {footer}
        {hint ? <div className="tx-hint" role="status">{hint}</div> : null}
      </div>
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
  );
}

export type TiaHeaderView = 'chat' | 'history' | 'kb' | 'kbnew';
export interface TiaHeaderProps {
  /** `chat` = history, title, mic, voice, new chat, close · `history` = back, "Chats", new chat, close · `kb` / `kbnew` = back, title, close. */
  view?: TiaHeaderView;
  /** "Hey Tia" listening is on (the mic button is pressed and shows a green dot). */
  micOn?: boolean;
  /** Tia reads her replies aloud. */
  voiceOn?: boolean;
  onHistory?: () => void;
  onBack?: () => void;
  onMic?: () => void;
  onVoice?: () => void;
  onNewChat?: () => void;
  onClose?: () => void;
}

/** The 80 px header of the column in its four forms. */
export function TiaHeader({ view = 'chat', micOn = false, voiceOn = false, onHistory, onBack, onMic, onVoice, onNewChat, onClose }: TiaHeaderProps) {
  const close = <button type="button" className="tx-hb" aria-label="Close Tia" title="Close (Esc)" onClick={onClose}>{I.close}</button>;
  if (view === 'kb' || view === 'kbnew') {
    return (<><button type="button" className="tx-hb" aria-label="Back" onClick={onBack}>{I.back}</button><h2>{view === 'kb' ? 'Knowledge Base' : 'New Knowledge Base'}</h2>{close}</>);
  }
  if (view === 'history') {
    return (<>
      <button type="button" className="tx-hb" aria-label="Back to chat" onClick={onBack}>{I.back}</button><h2>Chats</h2>
      <button type="button" className="tx-hb" aria-label="New chat" title="New chat" onClick={onNewChat}>{I.plus}</button>{close}
    </>);
  }
  return (<>
    <button type="button" className="tx-hb" aria-label="Chat history" title="Chat history" onClick={onHistory}>{I.menu}</button>
    <h2>Tia - Your Ai Assistant</h2>
    <button type="button" className="tx-hb mic" aria-pressed={micOn} aria-label="Voice commands" title={micOn ? 'Listening for “Hey Tia” — click to turn off' : 'Turn on “Hey Tia” voice commands'} onClick={onMic}>{I.mic}</button>
    <button type="button" className="tx-hb" aria-pressed={voiceOn} aria-label="Tia's voice" title={voiceOn ? 'Voice on' : 'Voice off'} onClick={onVoice}>{voiceOn ? I.von : I.voff}</button>
    <button type="button" className="tx-hb" aria-label="New chat" title="New chat" onClick={onNewChat}>{I.plus}</button>
    {close}
  </>);
}
