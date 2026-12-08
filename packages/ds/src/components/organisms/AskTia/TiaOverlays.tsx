import { useCallback, useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { clsx } from 'clsx';
import { TiaRing } from './TiaRing';
import { TiaIcon } from './icons';

const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface TiaPeekProps {
  /** Overdue follow-ups. */
  count: number;
  onShow?: () => void;
  onDismiss?: () => void;
}

/** Tia's daily peek (`#tia-peek`, once a day, top right): "n follow-ups are overdue today. Want to see them?" */
export function TiaPeek({ count, onShow, onDismiss }: TiaPeekProps) {
  return (
    <div id="tia-peek" role="status">
      <TiaRing />
      <div>
        <p><b>{count} follow-up{count > 1 ? 's are' : ' is'} overdue</b> today. Want to see them?</p>
        <button type="button" className="btn btn-p h-8 px-3 !text-xs" id="tiaPk" onClick={onShow}>Show me</button>
      </div>
      <button type="button" className="tx-x" aria-label="Dismiss" onClick={onDismiss}><TiaIcon name="x" /></button>
    </div>
  );
}

export interface TiaSelectionPillProps {
  /** Rows selected. */
  count: number;
  /** Position: centre of the page and just above the bulk bar (`position: fixed`). */
  left?: number | string;
  bottom?: number | string;
  onAsk?: () => void;
  /** Draw it in the flow (stories). */
  inline?: boolean;
}

/** "n selected · Ask Tia about these": shows over a table with selected rows while the panel is closed. */
export function TiaSelectionPill({ count, left, bottom = 24, onAsk, inline }: TiaSelectionPillProps) {
  const style: CSSProperties = inline ? { position: 'static', transform: 'none', width: 'max-content' } : { left, bottom };
  return (
    <div id="tia-selpill" role="region" aria-label="Selected leads" style={style}>
      <span id="tiaSelN">{count} selected</span>
      <button type="button" id="tiaSelAsk" onClick={onAsk}><TiaIcon name="spark" /> Ask Tia about these</button>
    </div>
  );
}

/** `listen` = waiting for the command (slow, calm) · `reply` = Tia answers (fast, brighter). */
export type TiaGlowState = 'listen' | 'reply';

export interface TiaEdgeGlowProps {
  /** `null` = off. */
  state: TiaGlowState | null;
  /** Level 0 … 1: how thick and blurred the edge is. Drives `--lv`. */
  level?: number;
  /** Lets `useEdgeGlow` write the live level without re-rendering. */
  glowRef?: RefObject<HTMLDivElement>;
}

/** The Siri-style light round the screen edge while "Hey Tia" listens or Tia answers by voice (`#tia-glow`). */
export function TiaEdgeGlow({ state, level = 0.3, glowRef }: TiaEdgeGlowProps) {
  return (
    <div id="tia-glow" ref={glowRef} className={clsx(state && 'on', state === 'reply' && 'fast')} aria-hidden="true" style={{ '--lv': level } as CSSProperties}>
      <i className="g2" /><i className="g1" />
    </div>
  );
}

/** The edge glow's engine: its level follows the microphone (when it can be tapped) or a gentle pulse. Same maths as the prototype's `Glow`. */
export function useEdgeGlow() {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<TiaGlowState | null>(null);
  const st = useRef<TiaGlowState | null>(null);
  const raf = useRef(0);
  const pulseV = useRef(0);
  const lvl = useRef(0.3);
  const an = useRef<AnalyserNode | null>(null);
  const buf = useRef<Uint8Array | null>(null);
  const actx = useRef<AudioContext | null>(null);
  const stream = useRef<MediaStream | null>(null);

  const loop = useCallback((t: number) => {
    if (!st.current) { raf.current = 0; return; }
    const base = st.current === 'listen' ? 0.22 + 0.08 * Math.sin(t / 420) : 0.5 + 0.18 * Math.sin(t / 160);
    let lv0 = 0;
    if (an.current && buf.current) {
      an.current.getByteTimeDomainData(buf.current);
      let sum = 0;
      for (let i = 0; i < buf.current.length; i++) { const v = (buf.current[i] - 128) / 128; sum += v * v; }
      lv0 = Math.min(1, Math.sqrt(sum / buf.current.length) * 5);
    }
    pulseV.current *= 0.92;
    lvl.current += (Math.max(base, lv0, pulseV.current) - lvl.current) * 0.25;
    ref.current?.style.setProperty('--lv', lvl.current.toFixed(3));
    raf.current = requestAnimationFrame(loop);
  }, []);

  const on = useCallback((s: TiaGlowState) => {
    st.current = s; setState(s);
    if (reducedMotion()) { ref.current?.style.setProperty('--lv', '.35'); return; }
    if (!raf.current) raf.current = requestAnimationFrame(loop);
  }, [loop]);
  const off = useCallback(() => { st.current = null; setState(null); }, []);
  const pulse = useCallback((v?: number) => { pulseV.current = Math.max(pulseV.current, v ?? 0.8); }, []);
  const untap = useCallback(() => {
    try { stream.current?.getTracks().forEach((t) => t.stop()); void actx.current?.close(); } catch { /* already closed */ }
    stream.current = null; actx.current = null; an.current = null;
  }, []);
  const tap = useCallback(async () => {
    if (an.current || !navigator.mediaDevices?.getUserMedia) return;
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      const C = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      actx.current = new C();
      const src = actx.current.createMediaStreamSource(stream.current);
      an.current = actx.current.createAnalyser();
      an.current.fftSize = 256;
      buf.current = new Uint8Array(an.current.fftSize);
      src.connect(an.current);
    } catch { an.current = null; }
  }, []);
  useEffect(() => () => { cancelAnimationFrame(raf.current); untap(); }, [untap]);
  return { ref, state, on, off, pulse, tap, untap };
}
