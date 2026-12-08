import type { TiaSound } from '@/components/organisms/AskTia';

/** UI sounds (Web Audio, same tones as the prototype). Off when `localStorage.tiaSfx === '0'`. */
let ac: AudioContext | null = null;
function tone(f1: number, f2: number, dur: number, vol = 0.05, type: OscillatorType = 'sine', delay = 0) {
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ac = ac ?? new AC();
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
  } catch { /* no audio */ }
}
const SFX: Record<TiaSound, () => void> = {
  send: () => tone(520, 980, 0.14, 0.045),
  done: () => { tone(660, 660, 0.18, 0.035); tone(990, 990, 0.28, 0.03, 'sine', 0.09); },
  micOn: () => tone(440, 760, 0.12, 0.04),
  micOff: () => tone(700, 380, 0.12, 0.035),
  tick: () => tone(1200, 1200, 0.03, 0.02, 'triangle'),
  nope: () => tone(220, 150, 0.16, 0.05, 'triangle'),
  stop: () => tone(500, 300, 0.1, 0.03),
};
export function sfx(kind: TiaSound) {
  let on = true;
  try { on = localStorage.getItem('tiaSfx') !== '0'; } catch { /* storage blocked */ }
  if (on) SFX[kind]?.();
}
