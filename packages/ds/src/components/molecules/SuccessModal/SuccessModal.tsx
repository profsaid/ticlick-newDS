import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { inlineOverlay, ModalButton } from '@/components/molecules/Modal';
import type { ModalAction } from '@/components/molecules/Modal';

export interface SuccessModalProps {
  /** Title (`h3`, also the `aria-label`). */
  title: string;
  /** Text under the title (`text-sm text-grey-700`). */
  children?: ReactNode;
  /** Footer buttons, centred (1 - 2). The last gets focus. */
  actions?: ModalAction[];
  open?: boolean;
  /** Esc and press on the backdrop. */
  onClose?: () => void;
  /** Static check, no pop / draw animation (`.okchk.still`). Default: follows `prefers-reduced-motion`. */
  still?: boolean;
  /** Focus the last button on open. Default `true` (off when `inline`). */
  autoFocus?: boolean;
  /** Draw the backdrop as a block in the page (stories / docs). */
  inline?: boolean;
  inlineHeight?: number;
}

/** Prototype `successModal({title, body, actions})` — 420 px centred dialog with the animated green check (`.okc` circle pops, `.okp` tick draws). The prototype also plays a two-note chime 380 ms after opening; sound is not part of this component. */
export function SuccessModal({ title, children, actions = [], open = true, onClose, still, autoFocus, inline, inlineHeight = 420 }: SuccessModalProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [rm, setRm] = useState(() => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches);
  useEffect(() => {
    if (typeof matchMedia !== 'function') return undefined;
    const m = matchMedia('(prefers-reduced-motion:reduce)');
    const f = () => setRm(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  useEffect(() => {
    if (!open || !(autoFocus ?? !inline)) return;
    const b = ref.current?.querySelectorAll<HTMLButtonElement>('button.btn');
    if (b?.length) b[b.length - 1].focus();
  }, [open, autoFocus, inline]);
  if (!open) return null;
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose?.(); };
  return (
    <div className="overlay" style={inline ? inlineOverlay(inlineHeight) : undefined} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }} onKeyDown={onKey}>
      <div ref={ref} className="modal text-center" role="dialog" aria-modal="true" aria-label={title} style={{ width: 420 }} data-success="">
        <div className={`okchk ${still ?? rm ? 'still' : ''}`} aria-hidden="true">
          <svg viewBox="0 0 72 72" width="72" height="72">
            <circle cx="36" cy="36" r="33" className="okc" />
            <path d="M22 37.5l9.5 9.5L51 27.5" className="okp" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-grey-1000 mt-4">{title}</h3>
        <div className="text-sm text-grey-700 mt-1.5">{children}</div>
        <div className="flex justify-center gap-3 mt-6">
          {actions.map((a, i) => <ModalButton key={i} action={a} className="px-6" />)}
        </div>
      </div>
    </div>
  );
}
