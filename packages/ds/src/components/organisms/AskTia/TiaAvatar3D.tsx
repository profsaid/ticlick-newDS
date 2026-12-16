import { useEffect, useRef, useState } from 'react';
import { clsx } from 'clsx';
import tiaFull from '@/components/study-abroad/_shared/assets/tia-full.webp';
import tiaHead from '@/components/study-abroad/_shared/assets/tia-head.webp';
import { TiaHeadSvg } from './icons';
import { loadTiaKit, loadedTiaKit, reducedMotion, webgl2Available, type TiaEngineState } from './tiaKit';

/* One engine, one canvas: it lives in one host at a time (prototype `attachEng / releaseEng / engS`). The host that loses the canvas is told, so it shows its image again. */
let curHost: HTMLElement | null = null;
let curRelease: (() => void) | null = null;

function attachEngine(host: HTMLElement, mode: 'full' | 'head', state: TiaEngineState, onRelease: () => void) {
  const k = loadedTiaKit();
  if (!k) return;
  const e = k.getTiaEngine();
  if (curHost && curHost !== host) { try { e.detach(curHost); } catch { /* already gone */ } curRelease?.(); }
  curHost = host;
  curRelease = onRelease;
  e.setReducedMotion(reducedMotion());
  e.setTheme('brand');
  e.setState(state);
  e.attach(host, mode);
}
/** Takes the canvas out of `host` (or out of whichever host has it when none is given). */
export function releaseTiaEngine(host?: HTMLElement | null) {
  if (host && curHost !== host) return;
  const k = loadedTiaKit();
  if (curHost && k) { try { k.getTiaEngine().detach(curHost); } catch { /* already gone */ } }
  curRelease?.();
  curHost = null;
  curRelease = null;
}
/** State of the engine's current host (`welcome / thinking / typing / doing / waiting / success`). */
export function setTiaEngineState(state: TiaEngineState) { const k = loadedTiaKit(); if (curHost && k) try { k.getTiaEngine().setState(state); } catch { /* engine busy */ } }
let lookT = 0;
/** Tia's eyes follow this element (not with reduced motion). They let go after 1.4 s unless `hold` is set (a waiting confirm card keeps them). */
export function setTiaLookAt(el: HTMLElement | null | undefined, hold?: boolean) {
  const k = loadedTiaKit();
  if (!el || !k || reducedMotion()) return;
  try {
    const e = k.getTiaEngine();
    e.setLookAt(el);
    window.clearTimeout(lookT);
    if (!hold) lookT = window.setTimeout(() => { try { e.setLookAt(null); } catch { /* engine busy */ } }, 1400);
  } catch { /* engine busy */ }
}
/** Tia is speaking (her mouth moves). */
export function setTiaTalking(on: boolean) { const k = loadedTiaKit(); if (curHost && k) try { k.getTiaEngine().setTalking(on); } catch { /* engine busy */ } }

/** Little stars rising from the host (prototype `sparks`). They remove themselves. */
export function tiaSparks(host: HTMLElement | null | undefined, n: number, burst?: boolean) {
  if (reducedMotion() || !host) return;
  for (let i = 0; i < n; i += 1) {
    const s = document.createElement('span');
    s.className = 'tx-spark';
    const ang = burst ? (i / n) * Math.PI * 2 : -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
    const d = burst ? 44 : 30 + Math.random() * 30;
    s.style.cssText = `left:${50 + (Math.random() - 0.5) * 20}%;top:${burst ? 30 : 20}%;--x:${Math.cos(ang) * d}px;--y:${Math.sin(ang) * d}px;--c:${i % 2 ? 'var(--c-secondary-1000)' : 'var(--c-primary-700)'};animation-delay:${burst ? 0 : i * 0.25}s`;
    host.appendChild(s);
    window.setTimeout(() => s.remove(), 1800 + i * 250);
  }
}

export interface TiaAvatar3DProps {
  /** `full` = the hero of the empty state (160 px) · `head` = the live head inside a message's ring. */
  mode?: 'full' | 'head';
  /** Engine state when the canvas is attached (change it later with `setTiaEngineState`). */
  state?: TiaEngineState;
  /** Load and show the 3D model. `false` keeps the still image. Default `true`. */
  active?: boolean;
  /** Sparks rising when the model has appeared (hero). Default 3. */
  sparks?: number;
  /** Called when this host gets / loses the canvas. */
  onLive?: (live: boolean) => void;
  className?: string;
}

/**
 * Tia in 3D (prototype `mountAvatar` / `liveHead`). Loads the engine lazily; without WebGL2, or when it cannot load, shows the webp image.
 * Only one avatar is live at a time: a new one takes the canvas from the old, which goes back to its image.
 */
export function TiaAvatar3D({ mode = 'full', state, active = true, sparks = 3, onLive, className }: TiaAvatar3DProps) {
  const host = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [still, setStill] = useState<'wait' | 'image' | 'failed'>('wait');
  const live3d = useRef(onLive);
  live3d.current = onLive;
  const first = useRef(state);

  useEffect(() => {
    const el = host.current;
    if (!active || !el) return undefined;
    let gone = false;
    loadTiaKit().then(() => {
      if (gone || !el.isConnected) return;
      if (!webgl2Available()) { setStill('image'); return; }
      attachEngine(el, mode, first.current ?? (mode === 'full' ? 'welcome' : 'thinking'), () => { setLive(false); live3d.current?.(false); });
      setLive(true);
      live3d.current?.(true);
      if (mode === 'full') tiaSparks(el, sparks);
    }).catch(() => { if (!gone) setStill('failed'); });
    return () => { gone = true; releaseTiaEngine(el); };
  }, [active, mode, sparks]);

  if (mode === 'head') {
    return (
      <span ref={host as React.RefObject<HTMLSpanElement>} className={clsx(live && 'lv', className)}>
        {still === 'failed' ? <TiaHeadSvg /> : <img src={tiaHead} alt="" draggable={false} />}
      </span>
    );
  }
  return (
    <div ref={host} className={clsx('tx-hero tx-enter', className)} role="img" aria-label="Tia" data-live={live ? '' : undefined}>
      {still === 'image' ? <img src={tiaFull} alt="" draggable={false} /> : null}
      {still === 'failed' ? <div style={{ width: 120 }}><TiaHeadSvg /></div> : null}
    </div>
  );
}
