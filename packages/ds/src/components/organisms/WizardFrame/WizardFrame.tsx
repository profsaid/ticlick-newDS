import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Spinner } from '@/components/atoms/Spinner';

/* ---------------------------------------------------------------- stepper */

export interface WizardStepperProps {
  /** Step names (3, 4 or 5 steps). */
  steps: string[];
  /** Index of the current step. */
  current: number;
  /** Indexes of finished steps (tick instead of the number). */
  done?: number[];
  /** Subtitle under each step name; missing ones fall back to "Where you send students". */
  subtitles?: Array<string | null | undefined>;
  /** Index of the step whose tick is drawn with the stroke animation. */
  drawIndex?: number;
  /** Step pressed. */
  onStep?: (index: number) => void;
}

/** Step bar of the wizards (`stepper`, `wstepper`): numbered circles, name and subtitle, 80 px high. */
export function WizardStepper({ steps, current, done = [], subtitles, drawIndex = -1, onStep }: WizardStepperProps) {
  return (
    <div className="wstepper flex bg-white border-b border-primary-200 shrink-0 min-w-0" role="tablist">
      {steps.map((s, i) => {
        const isDone = done.includes(i) && i !== current;
        const on = i === current;
        const draw = isDone && i === drawIndex;
        return (
          <button key={s} type="button" role="tab" aria-selected={on} onClick={() => onStep?.(i)} className={clsx('flex-1 basis-0 min-w-0 h-20 flex items-center gap-3 px-6 text-left relative border-r border-primary-200 last:border-r-0 transition', !on && 'hover:bg-primary-50')}>
            <span className={clsx('w-10 h-10 rounded-full border flex items-center justify-center shrink-0 text-xl', on ? 'border-primary-1000 text-primary-1000 border-[1.5px]' : 'border-primary-300 text-primary-400')}>
              {isDone ? (
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="var(--c-primary-500)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4.5 10.5l3.5 3.5 7.5-8" pathLength={1} className={draw ? 'chk-draw' : ''} />
                </svg>
              ) : i + 1}
            </span>
            <span className="leading-tight min-w-0 flex-1">
              <span className={clsx('block text-xl font-semibold truncate', on ? 'text-primary-1000' : 'text-primary-600/80')} style={on ? undefined : { color: 'var(--c-primary-600)' }}>{s}</span>
              <span className={clsx('block text-sm truncate', on ? 'text-grey-700' : 'text-grey-500')}>{subtitles?.[i] || 'Where you send students'}</span>
            </span>
            {on && <span className="absolute left-0 right-0 bottom-0 h-0.5 bg-primary-1000" />}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------- core module tabs */

const MOD_IC = {
  ex: (
    <>
      <path d="M7.66667 2.16797L2.75 4.91797C1.83333 5.41797 1.83333 6.7513 2.75 7.2513L7.66667 10.0013C8.08333 10.2513 8.83333 10.2513 9.25 10.0013L14.1667 7.2513C15.0833 6.7513 15.0833 5.41797 14.1667 4.91797L9.25 2.16797C8.83333 1.91797 8.08333 1.91797 7.66667 2.16797Z" />
      <path d="M4.66699 8.66797V11.7513C4.66699 12.5013 5.25033 13.3346 6.00033 13.5846L7.83366 14.168C8.16699 14.2513 8.66699 14.2513 9.00033 14.168" />
      <path d="M15.417 9.58203V6.33203" />
      <path d="M12.083 13.5013H17.9163L16.083 11.668M17.9163 16.5013H12.083L13.9163 18.3346" />
    </>
  ),
  sa: (
    <>
      <path d="M7.66667 2.16797L2.75 4.91797C1.83333 5.41797 1.83333 6.7513 2.75 7.2513L7.66667 10.0013C8.08333 10.2513 8.83333 10.2513 9.25 10.0013L14.1667 7.2513C15.0833 6.7513 15.0833 5.41797 14.1667 4.91797L9.25 2.16797C8.83333 1.91797 8.08333 1.91797 7.66667 2.16797Z" />
      <path d="M4.66699 8.66797V11.7513C4.66699 12.5013 5.25033 13.3346 6.00033 13.5846L7.83366 14.168C8.16699 14.2513 8.66699 14.2513 9.00033 14.168" />
      <path d="M15.417 9.58203V6.33203" />
      <path d="M11.667 15.0013C11.667 15.8854 12.0182 16.7332 12.6433 17.3583C13.2684 17.9834 14.1163 18.3346 15.0003 18.3346C15.8844 18.3346 16.7322 17.9834 17.3573 17.3583C17.9825 16.7332 18.3337 15.8854 18.3337 15.0013C18.3337 14.1172 17.9825 13.2694 17.3573 12.6443C16.7322 12.0192 15.8844 11.668 15.0003 11.668C14.1163 11.668 13.2684 12.0192 12.6433 12.6443C12.0182 13.2694 11.667 14.1172 11.667 15.0013Z" />
      <path d="M11.667 15.0013H18.3337M15.0003 11.668C14.1087 12.5846 13.667 13.693 13.667 15.0013C13.667 16.3096 14.1087 17.418 15.0003 18.3346C15.892 17.418 16.3337 16.3096 16.3337 15.0013C16.3337 13.693 15.892 12.5846 15.0003 11.668Z" />
    </>
  ),
};

/** Small lock after "Study Abroad Programs" when the module is not in the plan (`SA_LOCK`). */
export function PlanLock() {
  return (
    <svg className="inline-block ml-1.5 -mt-0.5 opacity-70" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-label="Not in your plan">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export interface CoreModuleTabsProps {
  /** Current module. */
  module: 'ex' | 'sa';
  /** Study Abroad is not in the plan: lock icon after its label. */
  saLocked?: boolean;
  /** Module whose icon plays its entrance animation. */
  play?: 'ex' | 'sa' | null;
  onModule?: (m: 'ex' | 'sa') => void;
}

/** Exchange / Study Abroad tabs above the Core Application steps (`coreModTabs`). */
export function CoreModuleTabs({ module, saLocked = false, play = null, onModule }: CoreModuleTabsProps) {
  return (
    <div role="tablist" aria-label="Core application type" className="tabrow bg-white shrink-0">
      {(['ex', 'sa'] as const).map((m) => {
        const on = m === module;
        return (
          <button key={m} type="button" role="tab" aria-selected={on} data-tico="1" className={on ? 'on' : ''} onClick={() => onModule?.(m)}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 overflow-visible">
              <g className={play === m ? `mic-${m}` : ''}>{MOD_IC[m]}</g>
            </svg>
            {m === 'sa' ? <>Study Abroad Programs{saLocked && <PlanLock />}</> : 'Exchange Programs'}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------- footer buttons */

/** "Previous" (or another label) button of the wizard footer (`fPrev`). */
export function WizardPrevious({ label = 'Previous', onClick }: { label?: string; onClick?: () => void }) {
  return (
    <button type="button" className="btn btn-w h-12 px-5" onClick={onClick}>
      <Icon name="v:chevL" size={18} />
      {label}
    </button>
  );
}

export interface WizardNextProps {
  /** Label of the primary button (`Next`, `Publish`). */
  nextLabel?: string;
  /** Last step: no arrow after the label. */
  last?: boolean;
  /** Primary button disabled (title: "Set up the core application first"). */
  disabled?: boolean;
  /** Own tooltip of the disabled button. */
  disabledTitle?: string;
  /** Spinner and this text while the action runs; both buttons are locked. */
  busy?: string;
  onSaveLater?: () => void;
  onNext?: () => void;
}

/** "Save for later" + primary button group at the right of the wizard footer (`fRight`). */
export function WizardNext({ nextLabel = 'Next', last = false, disabled = false, disabledTitle, busy, onSaveLater, onNext }: WizardNextProps) {
  return (
    <div className="flex items-center gap-3">
      <button type="button" className="btn btn-o h-12 px-5" disabled={!!busy} onClick={onSaveLater}>Save for later</button>
      <button type="button" className="btn btn-p h-12 px-6" disabled={disabled || !!busy} title={disabled ? disabledTitle ?? 'Set up the core application first' : undefined} onClick={onNext}>
        {busy ? <><Spinner />{busy}</> : nextLabel}
        {!last && <Icon name="v:chevR" size={18} />}
      </button>
    </div>
  );
}

/* ---------------------------------------------------------------- frame */

export interface WizardFrameProps {
  /** Page title (`h1`). */
  title: ReactNode;
  /** Shows the back arrow before the title. */
  onBack?: () => void;
  /** Hide the back arrow. Default shows it when `onBack` is given. */
  showBack?: boolean;
  /** After the title, e.g. the "Template: …" pill of a program started from a template (prototype `ptPill`). */
  titleExtra?: ReactNode;
  /** Right end of the header, e.g. the "Save as template" button (prototype `ptHead`). */
  headerAction?: ReactNode;
  /** Exchange / Study Abroad tabs under the title (Core Application creation page). */
  coreTabs?: ReactNode;
  /** Step bar (`WizardStepper`). */
  steps?: ReactNode;
  /** Scrolling body (`#wiz-scroll`). */
  children?: ReactNode;
  /** Footer content (left: Previous / Cancel, right: `WizardNext`). `null` hides the footer. */
  footer?: ReactNode;
  /** Height of the frame. The prototype fills the page (`h-full`). */
  height?: number | string;
}

/** Full-page frame of the program / core application wizards (`wizFrame`): 80 px header with back arrow and title, step bar, scrolling body, 76 px footer. */
export function WizardFrame({ title, titleExtra, headerAction, onBack, showBack, coreTabs, steps, children, footer = null, height }: WizardFrameProps) {
  const back = showBack ?? !!onBack;
  return (
    <div className="h-full flex flex-col" style={height != null ? { height } : undefined}>
      <div className="h-20 shrink-0 bg-white border-b border-primary-200 flex items-center justify-between px-6">
        <div className="flex items-center gap-3">
          {back && (
            <button type="button" className="p-1 rounded-lg hover:bg-primary-50 text-grey-1000" aria-label="Back" onClick={onBack}>
              <Icon name="v:arrowL" size={22} strokeWidth={1.8} />
            </button>
          )}
          <h1 className="text-2xl font-semibold text-grey-1000">{title}</h1>
          {titleExtra}
        </div>
        {headerAction}
      </div>
      {coreTabs}
      {steps}
      <div id="wiz-scroll" className="flex-1 min-h-0 overflow-auto bg-app-bg">{children}</div>
      {footer == null ? null : (
        <div className="h-[76px] shrink-0 bg-white border-t border-primary-200 px-6 flex items-center justify-between" style={{ boxShadow: '0 -2px 8px rgb(var(--c-grey-1000-rgb) / .05)' }}>
          {footer}
        </div>
      )}
    </div>
  );
}
