import kitUrl from './tia-kit.js?url';

/** The 3D engine of Tia (`TiaEngine`) as far as Ask Tia uses it. The engine ships in `tia-kit.js` (copied untouched from the prototype bundle). */
export interface TiaEngine {
  attach(host: HTMLElement, mode: 'full' | 'head'): void;
  detach(host: HTMLElement): void;
  setState(state: TiaEngineState): void;
  setTheme(theme: string): void;
  setReducedMotion(on: boolean): void;
  setLookAt(el: HTMLElement | null): void;
  setTalking(on: boolean): void;
}
export type TiaEngineState = 'welcome' | 'thinking' | 'typing' | 'doing' | 'waiting' | 'success';
export interface TiaKitApi {
  getTiaEngine(): TiaEngine;
  TIA_IMGS?: { brand: { head: string; full: string } };
  tiaWarm?: () => void;
}
declare global { interface Window { TiaKit?: TiaKitApi } }

let kit: TiaKitApi | null = null;
let loading: Promise<TiaKitApi> | null = null;

/** WebGL2 is needed by the engine; without it Tia is drawn from her images. */
export const webgl2Available = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };
export const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** The engine once loaded, else null. */
export const loadedTiaKit = () => kit;

/**
 * Loads the 3D engine once, lazily: injects a `<script>` for `tia-kit.js` (React + three.js + TiaEngine, defines `window.TiaKit`).
 * Call it only when Tia opens or the Ask Tia button is hovered. Rejects when the script fails; callers then keep the images.
 */
export function loadTiaKit(): Promise<TiaKitApi> {
  if (kit) return Promise.resolve(kit);
  if (window.TiaKit?.getTiaEngine) { kit = window.TiaKit; return Promise.resolve(kit); }
  if (!loading) {
    loading = new Promise<TiaKitApi>((res, rej) => {
      const s = document.createElement('script');
      s.src = kitUrl;
      s.async = true;
      s.onload = () => { if (window.TiaKit?.getTiaEngine) { kit = window.TiaKit; res(kit); } else { loading = null; rej(new Error('TiaKit missing')); } };
      s.onerror = () => { loading = null; s.remove(); rej(new Error('TiaKit failed to load')); };
      document.head.appendChild(s);
    });
  }
  return loading;
}
