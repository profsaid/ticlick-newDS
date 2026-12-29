import { useEffect, useRef, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { SaIcon } from '../_shared/SaIcon';
import '../_shared/sa-base.css';
import './AgreementDrawer.css';

export interface SaModalProps {
  title: string;
  subtitle?: string;
  /** Width in px. */
  width?: number;
  /** Full-height panel on the right instead of a centred dialog. */
  drawer?: boolean;
  footer?: ReactNode;
  onClose: () => void;
  /** Draw inside the page (stories). */
  inline?: boolean;
  children: ReactNode;
}

/** The dialog / drawer shell of the Study Abroad app (`Modal`): close button, Escape and backdrop press close it. */
export function SaModal({ title, subtitle, width = 600, drawer, footer, onClose, inline, children }: SaModalProps) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (inline) return;
    const prev = document.activeElement as HTMLElement | null;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current(); };
    document.addEventListener('keydown', key);
    const t = setTimeout(() => (ref.current?.querySelector<HTMLElement>('input,textarea') ?? ref.current?.querySelector<HTMLElement>('button'))?.focus(), 30);
    return () => { clearTimeout(t); document.removeEventListener('keydown', key); prev?.focus?.(); };
  }, [inline]);
  return (
    <div className={clsx('sa-root ovl', drawer && 'drw')} style={inline ? { position: 'relative', height: 720 } : undefined} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} ref={ref} style={{ width }}>
        <div className="mh">
          <div className="col"><h3>{title}</h3>{subtitle && <p>{subtitle}</p>}</div>
          <button type="button" className="x" onClick={onClose} aria-label="Close"><SaIcon name="linear/close-square" size={drawer ? 24 : 20} /></button>
        </div>
        <div className="mb">{children}</div>
        {footer && <div className="mf">{footer}</div>}
      </div>
    </div>
  );
}

export interface SaTextAreaProps { label: string; value: string; onChange: (v: string) => void; placeholder?: string; max?: number; error?: string }

/** Labelled text area with the "Characters remaining" counter (`TextArea`). */
export function SaTextArea({ label, value, onChange, placeholder, max = 1000, error }: SaTextAreaProps) {
  return (
    <div className="col g4">
      <div className="row g12"><label className="lbl14">{label}</label><span className="cnt" aria-live="polite">Characters remaining : {max - value.length}</span></div>
      <textarea className="ta" aria-label={label} value={value} maxLength={max} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      {error && <span className="ferr">{error}</span>}
    </div>
  );
}
