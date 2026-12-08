import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Modal } from '@/components/molecules/Modal';
import { EXIT_REASONS, StatusAnimIcon, exitReasonOf, playStatusSound, reducedMotion } from '@/components/molecules/ParticipantStatusTag/shared';
import type { ExitReasonId } from '@/components/molecules/ParticipantStatusTag/shared';

/** What the dialog edits (prototype `S.exD`). */
export interface ExitDialogValue {
  /** Chosen reason; `null` = none yet. */
  reason: ExitReasonId | null;
  /** Chosen sub-reason (Canceled / Withdrawn). */
  sub: string | null;
  /** Typed reason (Other). */
  other: string;
  /** Optional note. */
  note: string;
}

/** Nothing picked. */
export const EMPTY_EXIT_VALUE: ExitDialogValue = { reason: null, sub: null, other: '', note: '' };

/** What `onConfirm` gets: the record without date / admin (the caller adds them). */
export interface ExitDialogResult {
  reason: ExitReasonId;
  sub: string | null;
  other: string;
  note: string;
}

export interface ExitDialogProps {
  /** Participant name. */
  name: string;
  /** Program name. */
  program: string;
  /** Current choices (controlled). Omit to let the dialog keep its own state, starting from `defaultValue`. */
  value?: ExitDialogValue;
  /** Initial choices when uncontrolled (e.g. `{ reason: 'withdrawn', sub: 'Student asked to withdraw', note: '…' }` for an accepted request). */
  defaultValue?: Partial<ExitDialogValue>;
  onChange?: (value: ExitDialogValue) => void;
  /** Opened from a withdrawal request: the title is "Accept withdrawal request" instead of "Mark as exit". */
  request?: boolean;
  /** Show this error message when the dialog opens (stories). It goes inside the card of the chosen reason, or under the subtitle when no reason is chosen. Changing a choice clears it. */
  error?: string | null;
  /** Called after the confirm animation + sound (560 ms, 60 ms with reduced motion), only when the choices are complete. */
  onConfirm?: (result: ExitDialogResult) => void;
  /** Cancel, close (x), Esc and backdrop. */
  onCancel?: () => void;
  open?: boolean;
  /** Play the soft low tick on open and the falling tones on confirm (prototype does). Default `true`. */
  sound?: boolean;
  /** Draw the icon's final frame, no stroke animation (stories / compares). */
  still?: boolean;
  /** Move focus into the dialog on open (the chosen reason's field, else the first reason). Default `true`, off when `inline`. */
  autoFocus?: boolean;
  /** Backdrop as a block in the page (stories / docs). */
  inline?: boolean;
  inlineHeight?: number;
}

const ARROWS = ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'];
const fwd = (k: string) => k === 'ArrowDown' || k === 'ArrowRight';

/**
 * Prototype `pstExit(r)` / `exModal()` (4cb1a0c): "Mark as exit" — reason cards, the chosen one slides open with its sub-reasons or the Other text field,
 * an optional note, errors inside the card that needs them (or under the subtitle when no reason is chosen). Built once and updated in place.
 * Arrow keys move between reasons (and select) and between sub-reasons; picking a reason moves focus to its field.
 */
export function ExitDialog({
  name, program, value, defaultValue, onChange, request, error, onConfirm, onCancel, open = true, sound = true, still, autoFocus, inline, inlineHeight,
}: ExitDialogProps) {
  const [own, setOwn] = useState<ExitDialogValue>({ ...EMPTY_EXIT_VALUE, ...defaultValue });
  const d = value ?? own;
  const set = (v: ExitDialogValue) => { if (value === undefined) setOwn(v); onChange?.(v); };
  const grp = useRef<HTMLDivElement>(null);
  const [err, setErr] = useState<{ for: string; msg: string } | null>(null);
  const [shown, setShown] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const timers = useRef<number[]>([]);
  const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)); };
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  // Prototype exErr(msg): the text goes in, the `show` class is added on the next frame so the slide plays.
  useEffect(() => {
    if (error) setErr({ for: d.reason || 'none', msg: error }); else setErr(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);
  useEffect(() => {
    setShown(false);
    if (!err) return undefined;
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, [err]);

  // Prototype exSync(focus): after a pick, focus the Other field, else the chosen / first sub-reason, else the reason itself.
  const focusCard = useCallback(() => {
    later(() => {
      const c = grp.current?.querySelector('.ex-r.on');
      const t = c && (c.querySelector('[data-exo]') || c.querySelector('.ex-sub.on') || c.querySelector('.ex-sub'));
      ((t || c?.querySelector('.ex-rb')) as HTMLElement | null)?.focus({ preventScroll: true });
    }, reducedMotion() ? 0 : 120);
  }, []);

  const wantFocus = autoFocus ?? !inline;
  useEffect(() => {
    if (!open) return;
    if (sound) playStatusSound('exitOpen');
    setBusy(false);
    setDone(false);
    if (!wantFocus) return;
    if (d.reason) focusCard(); else (grp.current?.querySelector('.ex-rb') as HTMLElement | null)?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const pickReason = (id: ExitReasonId) => {
    if (d.reason !== id) set({ ...d, reason: id, sub: null });
    setErr(null);
    focusCard();
  };
  const pickSub = (s: string) => { set({ ...d, sub: s }); setErr(null); };

  const confirm = () => {
    if (busy) return;
    const R = d.reason ? exitReasonOf(d.reason) : null;
    const msg = !R ? 'Pick a reason.' : R.subs.length && !d.sub ? 'Pick what happened.' : R.text && !d.other.trim() ? 'Type the reason.' : '';
    if (msg) {
      setErr({ for: d.reason || 'none', msg });
      const g = grp.current;
      ((!R ? g?.querySelector('.ex-rb') : R.text ? g?.querySelector('.ex-r.on [data-exo]') : g?.querySelector('.ex-r.on .ex-sub')) as HTMLElement | null)?.focus();
      return;
    }
    const result: ExitDialogResult = { reason: R!.id, sub: R!.subs.length ? d.sub : null, other: R!.text ? d.other.trim() : '', note: d.note.trim() };
    setBusy(true);
    setDone(true);
    playStatusSound('exit');
    later(() => onConfirm?.(result), reducedMotion() ? 60 : 560);
  };

  const onGroupKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const t = e.target as HTMLElement;
    const b = t.closest('.ex-rb');
    if (!b || !ARROWS.includes(e.key)) return;
    e.preventDefault();
    const B = [...(grp.current?.querySelectorAll<HTMLElement>('.ex-rb') ?? [])];
    const n = B[(B.indexOf(b as HTMLElement) + (fwd(e.key) ? 1 : -1) + B.length) % B.length];
    n.focus();
    n.click();
  };
  const onSubKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!ARROWS.includes(e.key)) return;
    e.preventDefault();
    const B = [...e.currentTarget.querySelectorAll<HTMLElement>('.ex-sub')];
    const n = B[(B.indexOf((e.target as HTMLElement).closest('.ex-sub') as HTMLElement) + (fwd(e.key) ? 1 : -1) + B.length) % B.length];
    n.focus();
    n.click();
  };

  const errOf = (id: string) => {
    const on = !!err && err.for === id;
    return (
      <p className={clsx('ex-err', id === 'none' && 'ex-err-top', on && shown && 'show')} data-for={id} role="alert">
        {on ? <><Icon name="v:info" size={14} color="var(--c-red-600)" /><span>{err!.msg}</span></> : null}
      </p>
    );
  };
  const firstOn = d.reason === null;

  return (
    <Modal
      wide
      title={request ? 'Accept withdrawal request' : 'Mark as exit'}
      open={open}
      inline={inline}
      inlineHeight={inlineHeight}
      autoFocus={false}
      onClose={onCancel}
      actions={[{ label: 'Cancel', onClick: onCancel, disabled: busy }, { label: 'Mark as exit', variant: 'danger', onClick: confirm, disabled: busy }]}
    >
      <div className={clsx('pst-mi is-r', done && 'done')} aria-hidden="true"><StatusAnimIcon kind="r" size={28} still={still} /></div>
      <p className="text-grey-700">{name} · {program}. Only this program changes.</p>
      {errOf('none')}
      <div ref={grp} className="flex flex-col gap-2 mt-4" role="radiogroup" aria-label="Exit reason" data-exg onKeyDown={onGroupKey}>
        {EXIT_REASONS.map((R, i) => {
          const on = d.reason === R.id;
          return (
            <div key={R.id} className={clsx('ex-r', on && 'on')} data-r={R.id}>
              <button type="button" role="radio" aria-checked={on} className="ex-rb" tabIndex={on || (firstOn && i === 0) ? 0 : -1} onClick={() => pickReason(R.id)}>
                <span className="ex-dot" aria-hidden="true" />
                <span className="min-w-0 text-left">
                  <span className="block text-sm font-medium text-grey-1000">{R.label}</span>
                  <span className="block text-xs text-grey-600 mt-0.5">{R.help}</span>
                </span>
              </button>
              <div className="ex-x" {...(on ? null : ({ inert: '' } as Record<string, string>))}>
                <div className="ex-xi">
                  {R.subs.length ? (
                    <div className="ex-subs" role="radiogroup" aria-label={`${R.label}: what happened`} onKeyDown={onSubKey}>
                      {R.subs.map((s) => {
                        const sel = on && d.sub === s;
                        return (
                          <button key={s} type="button" role="radio" aria-checked={sel} className={clsx('ex-sub', sel && 'on')} onClick={() => pickSub(s)}>
                            <Icon name="v:tickCircle" size={14} color="currentColor" />
                            <span>{s}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                  {R.text ? (
                    <div className="ex-ot">
                      <input className="ex-in" data-exo dir="auto" maxLength={120} placeholder="Type the reason" aria-label="Reason" value={d.other} onChange={(e) => set({ ...d, other: e.target.value })} />
                    </div>
                  ) : null}
                  {errOf(R.id)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <label className="block mt-4 text-sm font-medium text-grey-800">
        Note <span className="font-normal text-grey-500">(optional)</span>
        <textarea data-exn rows={3} dir="auto" className="ex-in ex-ta mt-1.5" placeholder="Anything the team should know" value={d.note} onChange={(e) => set({ ...d, note: e.target.value })} />
      </label>
    </Modal>
  );
}
