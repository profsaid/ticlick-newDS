/**
 * Global UI sounds — the prototype's `SFX` (Web Audio, same tones, same priorities).
 * One sound per 24 ms burst: the highest priority wins. On/off is kept in `localStorage` key `ticlick.sfx` (same key as the prototype).
 * `installSfx()` listens to clicks, toggles, drag and drop, and watches the DOM for toasts, popovers, modals and drawers.
 */
type Snd = 'tap' | 'lift' | 'toggleOn' | 'toggleOff' | 'close' | 'open' | 'panel' | 'modal' | 'drop' | 'del' | 'trash' | 'success' | 'error';

const PRI: Record<Snd, number> = { tap: 1, lift: 3, toggleOn: 3, toggleOff: 3, close: 4, open: 5, panel: 6, modal: 6, drop: 7, del: 8, trash: 9, success: 8, error: 9 };

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let on = true;
try { on = localStorage.getItem('ticlick.sfx') !== 'off'; } catch { /* storage blocked */ }

const init = () => {
  if (ctx) return;
  const A = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!A) return;
  ctx = new A();
  master = ctx.createGain();
  master.gain.value = 0.55;
  master.connect(ctx.destination);
};

interface ToneOpt { type?: OscillatorType; g?: number; at?: number; delay?: number }
const tone = (f1: number, f2: number, dur: number, { type = 'sine', g = 0.05, at = 0.004, delay = 0 }: ToneOpt = {}) => {
  if (!ctx || !master) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const v = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f1, t);
  if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  v.gain.setValueAtTime(0, t);
  v.gain.linearRampToValueAtTime(g, t + at);
  v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(v);
  v.connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
};
const noise = (dur: number, { g = 0.03, f = 2400, q = 0.8, delay = 0 } = {}) => {
  if (!ctx || !master) return;
  const t = ctx.currentTime + delay;
  const n = Math.floor(ctx.sampleRate * dur);
  const b = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ctx.createBufferSource();
  const fl = ctx.createBiquadFilter();
  const v = ctx.createGain();
  s.buffer = b;
  fl.type = 'bandpass';
  fl.frequency.value = f;
  fl.Q.value = q;
  v.gain.value = g;
  s.connect(fl);
  fl.connect(v);
  v.connect(master);
  s.start(t);
};

const SND: Record<Snd, () => void> = {
  tap: () => { tone(1250, 900, 0.035, { g: 0.035 }); noise(0.012, { g: 0.02, f: 4000 }); },
  toggleOn: () => { tone(660, 660, 0.05, { g: 0.04 }); tone(990, 990, 0.07, { g: 0.04, delay: 0.05 }); },
  toggleOff: () => { tone(990, 990, 0.05, { g: 0.035 }); tone(660, 660, 0.07, { g: 0.035, delay: 0.05 }); },
  open: () => tone(520, 820, 0.09, { g: 0.035 }),
  close: () => tone(780, 500, 0.08, { g: 0.028 }),
  panel: () => { noise(0.14, { g: 0.035, f: 1200, q: 0.6 }); tone(420, 640, 0.12, { g: 0.02 }); },
  modal: () => { tone(392, 392, 0.08, { g: 0.03 }); tone(587, 587, 0.12, { g: 0.03, delay: 0.06 }); },
  lift: () => tone(420, 620, 0.06, { g: 0.03 }),
  drop: () => { tone(640, 300, 0.07, { g: 0.05 }); noise(0.03, { g: 0.025, f: 900 }); },
  del: () => tone(320, 140, 0.16, { g: 0.05, type: 'triangle' }),
  success: () => { tone(784, 784, 0.09, { g: 0.04, type: 'triangle' }); tone(1175, 1175, 0.18, { g: 0.04, type: 'triangle', delay: 0.08 }); },
  trash: () => { noise(0.22, { g: 0.09, f: 5200, q: 0.5 }); noise(0.12, { g: 0.05, f: 2600, q: 1.2, delay: 0.03 }); tone(260, 120, 0.12, { g: 0.025, type: 'triangle', delay: 0.02 }); },
  error: () => { tone(233, 233, 0.11, { g: 0.05, type: 'triangle' }); tone(196, 196, 0.16, { g: 0.05, type: 'triangle', delay: 0.12 }); },
};

let pend: Snd | null = null;
let timer = 0;
/** Play a UI sound (a no-op while sound effects are off or the browser has not allowed audio yet). */
export function playSfx(n: Snd) {
  if (!on || !ctx || ctx.state !== 'running' || !SND[n]) return;
  if (!pend || PRI[n] > PRI[pend]) pend = n;
  if (!timer) timer = window.setTimeout(() => { const p = pend; pend = null; timer = 0; try { if (p) SND[p](); } catch { /* no audio */ } }, 24);
}
const unlock = () => { init(); if (ctx && ctx.state === 'suspended') void ctx.resume(); };

const subs = new Set<() => void>();
/** Sound effects on (the account menu's switch). */
export const getSfxOn = () => on;
export function setSfxOn(v: boolean) {
  on = v;
  try { localStorage.setItem('ticlick.sfx', v ? 'on' : 'off'); } catch { /* storage blocked */ }
  subs.forEach((f) => f());
  if (v) { unlock(); window.setTimeout(() => playSfx('toggleOn'), 30); }
}
export const subscribeSfx = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

let installed = false;
/** Listen to the whole document once: clicks, toggles, drag and drop, and the toasts / popovers / modals / drawers that appear. */
export function installSfx() {
  if (installed || typeof document === 'undefined') return;
  installed = true;
  (['pointerdown', 'keydown'] as const).forEach((ev) => document.addEventListener(ev, unlock, { capture: true, passive: true }));
  document.addEventListener('click', (e) => {
    const el = e.target as Element | null;
    if (!el?.closest) return;
    if (el.closest('[role=switch][aria-label=Account],[role=menu][aria-label=Account] [role=switch]')) return; // the account switch plays its own tone
    const t = el.closest<HTMLElement>('input[type=checkbox],input[type=radio],[role=switch],[role=checkbox],[role=radio],[aria-pressed],.chk');
    if (t) {
      window.setTimeout(() => {
        const v = (t as HTMLInputElement).checked ?? (t.getAttribute('aria-checked') || t.getAttribute('aria-pressed')) === 'true';
        playSfx(v ? 'toggleOn' : 'toggleOff');
      }, 0);
      return;
    }
    const del = el.closest<HTMLElement>('button,a,[role=menuitem]');
    if (del && (del.querySelector('svg[data-ic=trash]') || /delete|remove|trash|discard/i.test(`${del.getAttribute('aria-label') ?? ''} ${del.title} ${del.dataset.act ?? ''} ${(del.textContent ?? '').slice(0, 30)}`))) { playSfx('trash'); return; }
    if (el.closest('button,a,[role=tab],[role=menuitem],[data-act],tr.clickable,label,summary,select')) playSfx('tap');
  }, true);
  document.addEventListener('dragstart', () => playSfx('lift'), true);
  document.addEventListener('drop', () => playSfx('drop'));
  new MutationObserver((ms) => {
    let open = false;
    let close = false;
    for (const m of ms) {
      m.addedNodes.forEach((n) => {
        if (n.nodeType !== 1) return;
        const e = n as HTMLElement;
        const c = e.classList;
        if (c.contains('tst-s') || c.contains('toast')) {
          const x = (e.textContent ?? '').toLowerCase();
          playSfx(/fail|error|couldn|can't|cannot|invalid|required|not allowed/.test(x) ? 'error' : /delet|remov|discard|archiv/.test(x) ? 'del' : 'success');
        } else if (c.contains('popover') || c.contains('pop2')) open = true;
        else if (c.contains('overlay')) playSfx(e.querySelector('.pv-drawer') ? 'panel' : e.querySelector('.modal.text-center') ? 'success' : 'modal');
        else if (c.contains('pv-drawer') || e.querySelector?.('.pv-drawer')) playSfx('panel');
      });
      m.removedNodes.forEach((n) => {
        if (n.nodeType !== 1) return;
        const c = (n as HTMLElement).classList;
        if (c.contains('popover') || c.contains('pop2') || c.contains('overlay')) close = true;
      });
    }
    if (open) playSfx('open'); else if (close) playSfx('close');
  }).observe(document.body, { childList: true, subtree: true });
}
