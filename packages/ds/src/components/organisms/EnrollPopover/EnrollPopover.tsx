import { useEffect, useRef, useState } from 'react';
import { Avatar } from '@/components/atoms/Avatar';
import { Icon } from '@/components/atoms/Icon';
import { inlineOverlay } from '@/components/molecules/Modal';

export interface EnrollPopoverProps {
  /** Person being enrolled. */
  name: string;
  /** Their e-mail, under the name. */
  email?: string;
  /** Program name. */
  program: string;
  /** Program code under the name, e.g. `#PRG-2600`. */
  programCode: string;
  /** Step: `ask` = "Are you sure you want to enroll?" · `enrolling` = the Enroll button shows its spinner · `done` = "Enrolled Successfully". Uncontrolled when omitted. */
  step?: 'ask' | 'enrolling' | 'done';
  /** Draw the backdrop as a block in the page (stories / docs). */
  inline?: boolean;
  /** Height of the block when `inline`. */
  inlineHeight?: number;
  /** The Enroll button was pressed (the host enrolls, then the dialog moves to `done` after 500 ms when uncontrolled). */
  onEnroll?: () => void;
  /** Cancel, Close, the X or Esc. */
  onClose?: () => void;
  /** "Open participant profile" pressed. */
  onOpenProfile?: () => void;
}

function Cards({ name, email, program, programCode, done }: { name: string; email?: string; program: string; programCode: string; done: boolean }) {
  return (
    <div className="relative flex flex-col gap-3">
      <div className="enr-card">
        <Avatar name={name} size={44} />
        <div className="min-w-0"><div className="text-[15px] font-medium text-grey-1000 truncate">{name}</div><div className="text-[13px] text-grey-600 truncate">{email ?? ''}</div></div>
      </div>
      <span className="enr-arrow" aria-hidden="true"><Icon name="v:chevD" size={14} /></span>
      <div className={done ? 'enr-card enr-done' : 'enr-card'}>
        <span className="w-11 h-11 rounded-full bg-primary-100 inline-flex items-center justify-center shrink-0"><Icon name="vx:teacher" size={22} color="var(--c-primary-1000)" /></span>
        <div className="min-w-0"><div className="text-[15px] font-medium text-grey-1000 truncate">{program}</div><div className="text-[13px] text-grey-600">{programCode}</div></div>
      </div>
    </div>
  );
}

/**
 * The Enroll dialog (prototype `enrollPop`): "Enroll To" with the person card, an arrow and the program card, Cancel / Enroll; after Enroll the
 * button shows "Enrolling…", then "Enrolled Successfully" with the animated check, the program card turned green, Close / Open participant profile.
 */
export function EnrollPopover({ name, email, program, programCode, step: stepProp, inline, inlineHeight = 560, onEnroll, onClose, onOpenProfile }: EnrollPopoverProps) {
  const [inner, setInner] = useState<'ask' | 'enrolling' | 'done'>('ask');
  const step = stepProp ?? inner;
  const go = useRef<HTMLButtonElement>(null);
  const open = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (!inline) (step === 'done' ? open : go).current?.focus(); }, [step, inline]);
  const [rm] = useState(() => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches);
  const enroll = () => {
    onEnroll?.();
    if (stepProp === undefined) { setInner('enrolling'); window.setTimeout(() => setInner('done'), 500); }
  };
  const keyEsc = (e: { key: string }) => { if (e.key === 'Escape') onClose?.(); };
  if (step === 'done') {
    return (
      <div className="overlay" style={inline ? inlineOverlay(inlineHeight) : undefined} onKeyDown={keyEsc}>
        <div className="modal enr-m text-center" role="dialog" aria-modal="true" aria-label="Enrolled successfully">
          <div className="px-4 pt-6 pb-4">
            <div className={`okchk ${rm ? 'still' : ''} mx-auto`} aria-hidden="true"><svg viewBox="0 0 72 72" width="56" height="56"><circle cx="36" cy="36" r="33" className="okc" /><path d="M22 37.5l9.5 9.5L51 27.5" className="okp" /></svg></div>
            <h3 className="text-lg font-semibold text-grey-1000 mt-3">Enrolled Successfully</h3>
            <p className="text-sm text-grey-600 mt-1 mb-5">{name} enrolled to {program} successfully.</p>
            <Cards name={name} email={email} program={program} programCode={programCode} done />
            <div className="grid grid-cols-2 gap-4 mt-8 text-left">
              <button type="button" className="btn btn-ol h-12" onClick={onClose}>Close</button>
              <button type="button" ref={open} className="btn btn-p h-12" onClick={onOpenProfile}>Open participant profile</button>
            </div>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="overlay" style={inline ? inlineOverlay(inlineHeight) : undefined} onKeyDown={keyEsc}>
      <div className="modal enr-m" role="dialog" aria-modal="true" aria-label={`Enroll to ${program}`}>
        <div className="enr-h">
          <span className="text-base font-semibold text-grey-1000">Enroll To</span>
          <button type="button" className="iconbtn !w-8 !h-8 !rounded-lg" aria-label="Close" onClick={onClose}><Icon name="v:x" size={16} /></button>
        </div>
        <div className="px-4 pb-4">
          <p className="text-center text-[15px] text-grey-800 my-4">Are you sure you want to enroll?</p>
          <Cards name={name} email={email} program={program} programCode={programCode} done={false} />
          <div className="enr-err hidden mt-3 text-sm text-red-600" role="alert" />
          <div className="grid grid-cols-2 gap-4 mt-8">
            <button type="button" className="btn btn-ol h-12" onClick={onClose}>Cancel</button>
            <button type="button" ref={go} className="btn btn-p h-12" disabled={step === 'enrolling'} onClick={enroll}>
              {step === 'enrolling' ? <><span className="spin" aria-hidden="true" />Enrolling…</> : 'Enroll'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
