import { tiaSound } from './sounds';

/* Browser speech APIs, typed just enough (they are not in lib.dom). */
interface SpeechResultLike { 0: { transcript: string }; }
interface SpeechEventLike { results: ArrayLike<SpeechResultLike>; }
interface SpeechRecognitionLike {
  lang: string; continuous: boolean; interimResults: boolean;
  onresult: ((e: SpeechEventLike) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null;
  start: () => void; stop: () => void; abort: () => void;
}
type SpeechCtor = new () => SpeechRecognitionLike;
const speechCtor = (): SpeechCtor | null => {
  const w = window as unknown as { SpeechRecognition?: SpeechCtor; webkitSpeechRecognition?: SpeechCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};
const audioCtor = (): typeof AudioContext => window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

/** "Hey Tia" wake phrase, with the ways a recogniser mishears it. */
export const TIA_WAKE = /(?:^|\b)(?:hey|hay|hi|okay|ok)[\s,.!:;-]*(?:tia|tea|tiya|thia|tya|teah|t[\s.]*i[\s.]*a)\b[\s,.!:;-]*/i;

/** What the voice engine needs from the panel's owner. */
export interface TiaVoiceHost {
  /** The edge glow. */
  glow: { on: (s: 'listen' | 'reply') => void; off: () => void; pulse: (v?: number) => void; tap: () => Promise<void>; untap: () => void };
  /** A short message (toast when the panel is closed, a hint inside it when open). */
  notice: (msg: string, quiet?: boolean) => void;
  /** The "Hey Tia" switch changed (button state, the listening dot). */
  onMic: (on: boolean) => void;
  /** The wake phrase was heard: stop Tia if busy, open the panel, hush her voice. */
  onAwake: () => void;
  /** The words after "Hey Tia" so far (fills the composer). */
  onTranscript: (text: string) => void;
  /** The command is complete: ask Tia. */
  onCommand: (cmd: string) => void;
  /** Tia is working (the glow stays on while she answers a voice turn). */
  isBusy: () => boolean;
  /** Dictation: the text so far, the live bars (0 … 1 × 18) and the box to focus. */
  onDictation: (text: string) => void;
  onBars: (levels: number[]) => void;
  onDictState: (recording: boolean) => void;
  nudge: () => void;
  focus: () => void;
  /** The text already in the composer when dictation starts. */
  getText: () => string;
}

/** The voice side of Ask Tia — "Hey Tia" always-listening mode and the composer's dictation — ported from the prototype's closures. Feature-detects `SpeechRecognition` and the microphone and says so when they are missing. */
export class TiaVoice {
  mic = false;
  /** A voice turn is in progress: the glow stays until Tia has answered. */
  voiceTurn = false;
  fake = false;
  mode: 'wake' | 'cap' = 'wake';
  private rec: SpeechRecognitionLike | null = null;
  private wakeFrom = 0;
  private capStart = 0;
  private curFull = '';
  private lastCmd = '';
  private silT = 0;
  private restarts: number[] = [];
  private drec: SpeechRecognitionLike | null = null;
  private dStream: MediaStream | null = null;
  private dAc: AudioContext | null = null;
  private dRaf = 0;
  constructor(private h: TiaVoiceHost) {}

  get supported() { return !!speechCtor(); }
  get dictating() { return !!this.drec; }

  setMic(on: boolean, quiet = false) {
    if (on && !this.supported && !this.fake) { this.h.notice('Voice commands need Chrome or Edge', true); return; }
    this.mic = on;
    if (on) { void this.h.glow.tap(); this.listen(); } else { this.stopRec(); this.h.glow.untap(); this.endCap(true); this.h.glow.off(); }
    if (on && !quiet) { this.h.glow.on('listen'); window.setTimeout(() => { if (this.mode !== 'cap' && !this.voiceTurn) this.h.glow.off(); }, 1600); }
    this.h.onMic(on);
    try { localStorage.setItem('tiaMic', on ? '1' : ''); } catch { /* storage blocked */ }
    if (!quiet) this.h.notice(on ? 'Listening for “Hey Tia”' : 'Voice commands are off');
  }
  /** Turn "Hey Tia" back on after a reload when the browser already allows the microphone. */
  restore() {
    if (!this.supported) return;
    try {
      if (localStorage.getItem('tiaMic') === '1' && navigator.permissions) {
        void navigator.permissions.query({ name: 'microphone' as PermissionName }).then((p) => { if (p.state === 'granted') this.setMic(true, true); }).catch(() => undefined);
      }
    } catch { /* storage blocked */ }
  }
  stopRec() {
    const r = this.rec; this.rec = null;
    if (r) { r.onend = r.onerror = r.onresult = null; try { r.abort(); } catch { /* not started */ } }
  }
  listen() {
    const SR = speechCtor();
    if (!SR || this.rec || !this.mic) return;
    const r = new SR();
    r.continuous = true; r.interimResults = true; r.lang = 'en-US';
    r.onresult = (e) => { this.curFull = [...Array.from(e.results)].map((x) => x[0].transcript).join(' ').replace(/\s+/g, ' ').trim(); this.h.glow.pulse(0.6); this.feed(); };
    r.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        this.mic = false; this.stopRec(); this.h.glow.untap(); this.endCap(true); this.h.glow.off(); this.h.onMic(false);
        this.h.notice('Microphone is blocked. Allow it in the browser to use “Hey Tia”', true);
      }
    };
    r.onend = () => {
      this.rec = null; this.wakeFrom = 0;
      if (this.mode === 'cap') { this.capStart = 0; this.endCap(); }
      if (!this.mic) return;
      const now = Date.now();
      this.restarts = this.restarts.filter((t) => now - t < 5000);
      this.restarts.push(now);
      if (this.restarts.length > 6) { this.mic = false; this.h.glow.untap(); this.h.onMic(false); return; }
      window.setTimeout(() => this.listen(), 300);
    };
    try { r.start(); this.rec = r; } catch { /* already running */ }
  }
  /** Feed text as if it were heard (the prototype's test hook, and what typing "Hey Tia …" does). */
  hear(t: string) { this.fake = true; if (!this.mic) this.setMic(true, true); this.curFull = (this.curFull + ' ' + t).trim(); this.h.glow.pulse(0.8); this.feed(); }
  feed() {
    if (this.mode === 'wake') {
      const m = TIA_WAKE.exec(this.curFull.slice(this.wakeFrom));
      if (!m) return;
      this.mode = 'cap'; this.capStart = this.wakeFrom + m.index + m[0].length; this.lastCmd = '';
      this.voiceTurn = true; this.h.onAwake(); this.h.glow.on('listen');
    }
    if (this.mode === 'cap') {
      const m = TIA_WAKE.exec(this.curFull.slice(this.wakeFrom));
      if (m) this.capStart = this.wakeFrom + m.index + m[0].length;
      this.lastCmd = this.curFull.slice(this.capStart).trim();
      this.h.onTranscript(this.lastCmd);
      window.clearTimeout(this.silT);
      this.silT = window.setTimeout(() => this.endCap(), this.lastCmd ? 1400 : 7000);
    }
  }
  endCap(cancel = false) {
    window.clearTimeout(this.silT);
    if (this.mode !== 'cap') return;
    this.mode = 'wake'; this.wakeFrom = this.curFull.length;
    const cmd = this.lastCmd; this.lastCmd = '';
    this.h.onTranscript('');
    if (cancel || !cmd) { this.voiceTurn = false; this.h.glow.off(); return; }
    this.h.glow.on('reply'); this.h.onCommand(cmd);
    window.setTimeout(() => { if (!this.h.isBusy() && this.mode !== 'cap') { this.voiceTurn = false; this.h.glow.off(); } }, 1500);
  }

  /* ---- composer dictation: fills the box, you send; live waveform ---- */
  async dictStart() {
    const SR = speechCtor();
    if (!SR) { this.h.notice('Speaking to Tia needs Chrome or Edge', true); this.h.nudge(); return; }
    if (this.rec) this.stopRec();
    const t = this.h.getText();
    const base = t ? t.trim() + ' ' : '';
    const r = new SR();
    r.lang = 'en-US'; r.interimResults = true; r.continuous = false;
    r.onresult = (e) => this.h.onDictation(base + [...Array.from(e.results)].map((x) => x[0].transcript).join(''));
    r.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') this.h.notice('Microphone is blocked. Allow it in the browser to speak to Tia', true); };
    r.onend = () => this.dictEnd();
    try { r.start(); this.drec = r; } catch { return; }
    this.h.onDictState(true); tiaSound('micOn'); this.h.glow.on('listen'); this.h.focus();
    try {
      this.dStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.dAc = new (audioCtor())();
      const an = this.dAc.createAnalyser(); an.fftSize = 64;
      this.dAc.createMediaStreamSource(this.dStream).connect(an);
      const buf = new Uint8Array(an.frequencyBinCount);
      const loop = () => {
        if (!this.drec) return;
        an.getByteFrequencyData(buf);
        this.h.onBars(Array.from({ length: 18 }, (_, i) => buf[(i + 2) % buf.length] / 255));
        this.h.glow.pulse(Math.min(1, buf[4] / 180));
        this.dRaf = requestAnimationFrame(loop);
      };
      loop();
    } catch {
      let t2 = 0;
      const fake = () => {
        if (!this.drec) return;
        t2 += 0.18;
        this.h.onBars(Array.from({ length: 18 }, (_, i) => 0.25 + 0.25 * Math.sin(t2 + i * 0.7) + 0.2 * Math.random()));
        this.dRaf = window.setTimeout(fake, 90);
      };
      fake();
    }
  }
  dictEnd() {
    if (!this.drec) return;
    const r = this.drec; this.drec = null;
    try { r.stop(); } catch { /* stopped */ }
    cancelAnimationFrame(this.dRaf); window.clearTimeout(this.dRaf);
    try { this.dStream?.getTracks().forEach((t) => t.stop()); void this.dAc?.close(); } catch { /* closed */ }
    this.dStream = this.dAc = null;
    this.h.onDictState(false); tiaSound('micOff');
    if (this.mode !== 'cap' && !this.voiceTurn) this.h.glow.off();
    if (this.mic) window.setTimeout(() => this.listen(), 300);
    this.h.focus();
  }
  /** Stop everything (the panel closes). */
  dispose() { this.stopRec(); this.endCap(true); this.dictEnd(); }
}
