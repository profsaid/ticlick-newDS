import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { TIA_WIDTH, clampTiaWidth } from './useTiaWidth';

export interface TiaResizeDividerProps {
  /** Current width of the panel. */
  width: number;
  /** Widest allowed now (`aria-valuemax`). */
  max?: number;
  /** Drag, arrows (16 px, Shift 64) and Home / double click (396). `persist` = save it. */
  onWidthChange?: (w: number, persist: boolean) => void;
  /** Pressed / released: the panel gets `.rzing` and the page stops selecting text. */
  onDragging?: (on: boolean) => void;
  /** Show the tip (Close · Resize · Reset) without waiting for hover (stories). */
  tipOpen?: boolean;
}

/** The panel's left edge: a 1 px line that grows purple on hover, the handle to resize (drag · ← → · double click resets), the light that travels along it while Tia is busy, and a tip after 350 ms. */
export function TiaResizeDivider({ width, max, onWidthChange, onDragging, tipOpen }: TiaResizeDividerProps) {
  const drag = useRef<{ x: number; w: number } | null>(null);
  const tm = useRef(0);
  const lastY = useRef(0);
  const [tip, setTip] = useState(false);
  const [ty, setTy] = useState<number | null>(null);
  const show = () => { setTy(Math.max(70, Math.min(window.innerHeight - 70, lastY.current || window.innerHeight / 2))); setTip(true); };
  const hide = () => { window.clearTimeout(tm.current); setTip(false); };
  const set = (w: number, persist: boolean) => onWidthChange?.(w, persist);
  const end = () => { if (!drag.current) return; drag.current = null; onDragging?.(false); document.documentElement.classList.remove('tia-rz-on'); };
  const key = (e: KeyboardEvent) => {
    const st = e.shiftKey ? 64 : 16;
    if (e.key === 'ArrowLeft') { e.preventDefault(); set(clampTiaWidth(width + st), true); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); set(clampTiaWidth(width - st), true); }
    else if (e.key === 'Home') { e.preventDefault(); set(TIA_WIDTH.def, true); }
  };
  return (
    <div
      className="tx-rz" id="tiaRz" role="separator" aria-orientation="vertical" aria-label="Resize Tia" tabIndex={0}
      aria-valuemin={TIA_WIDTH.min} aria-valuemax={max ?? TIA_WIDTH.max} aria-valuenow={width}
      onPointerEnter={(e) => { lastY.current = e.clientY; if (drag.current) return; window.clearTimeout(tm.current); tm.current = window.setTimeout(show, 350); }}
      onPointerLeave={() => { if (!drag.current) hide(); }}
      onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
        if (e.button !== 0) return;
        hide();
        drag.current = { x: e.clientX, w: width };
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* no capture: the move still works over the handle */ }
        onDragging?.(true);
        document.documentElement.classList.add('tia-rz-on');
        e.preventDefault();
      }}
      onPointerMove={(e) => { lastY.current = e.clientY; if (drag.current) set(clampTiaWidth(drag.current.w + (drag.current.x - e.clientX)), true); }}
      onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
      onDoubleClick={() => { hide(); set(TIA_WIDTH.def, true); }}
      onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) { lastY.current = window.innerHeight / 2; show(); } }}
      onBlur={hide} onKeyDown={key}
    >
      <span className="tx-lt" />
      <div className={'tx-rztip' + (tip || tipOpen ? ' on' : '')} id="tiaRzTip" role="tooltip" style={ty !== null ? ({ '--ty': ty + 'px' } as CSSProperties) : undefined}>
        <div>Close <kbd>Esc</kbd></div><div>Resize <kbd>Drag</kbd></div><div>Reset <kbd>Double Click</kbd></div>
      </div>
    </div>
  );
}
