/** Ask Tia's UI sounds — Web Audio, the same tones as the prototype's `SFX`. There is no off switch yet (open decision, kept as the prototype has it). */
export type TiaSound = 'send' | 'done' | 'micOn' | 'micOff' | 'tick' | 'nope' | 'stop';

let ac: AudioContext | null = null;
type AudioCtor = typeof AudioContext;
const tone = (f1: number, f2: number, dur: number, vol = 0.05, type: OscillatorType = 'sine', delay = 0) => {
  try {
    const Ctor: AudioCtor | undefined = window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext;
    if (!Ctor) return;
    ac = ac ?? new Ctor();
    const t = ac.currentTime + delay;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f1, t);
    o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  } catch { /* no audio: stay silent */ }
};
const SFX: Record<TiaSound, () => void> = {
  send: () => tone(520, 980, 0.14, 0.045),
  done: () => { tone(660, 660, 0.18, 0.035); tone(990, 990, 0.28, 0.03, 'sine', 0.09); },
  micOn: () => tone(440, 760, 0.12, 0.04),
  micOff: () => tone(700, 380, 0.12, 0.035),
  tick: () => tone(1200, 1200, 0.03, 0.02, 'triangle'),
  nope: () => tone(220, 150, 0.16, 0.05, 'triangle'),
  stop: () => tone(500, 300, 0.1, 0.03),
};
/** Play one of Ask Tia's sounds (the browser may block it before the first user gesture; that is fine). */
export function tiaSound(k: TiaSound): void {
  let on = true;
  try { on = localStorage.getItem('tiaSfx') !== '0'; } catch { /* storage blocked: sounds on */ }
  if (on) SFX[k]?.();
}

/**
 * Sparkles round the avatar when Tia finishes a change (prototype `sparks`). Skipped under reduced motion.
 * @param host element to put the sparks in (its position must be non-static)
 * @param n number of sparks
 * @param burst `true` = a ring burst, `false` = float upward
 */
export function tiaSparks(host: HTMLElement | null, n: number, burst = false): void {
  if (!host || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.className = 'tx-spark';
    const ang = burst ? (i / n) * Math.PI * 2 : -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
    const d = burst ? 44 : 30 + Math.random() * 30;
    s.style.cssText = `left:${50 + (Math.random() - 0.5) * 20}%;top:${burst ? 30 : 20}%;--x:${Math.cos(ang) * d}px;--y:${Math.sin(ang) * d}px;--c:${i % 2 ? 'var(--c-secondary-1000)' : 'var(--c-primary-500)'};animation-delay:${burst ? 0 : i * 0.25}s`;
    host.appendChild(s);
    window.setTimeout(() => s.remove(), 1800 + i * 250);
  }
}
