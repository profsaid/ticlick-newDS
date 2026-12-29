import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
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
  /** Typed reason (Other): the first line of the Reason box, kept for the exit record. */
  other: string;
  /** The Reason box (required, 9 Dec 20:46): filled from the picked reason and sub-reason, the admin can add to it. */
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
  /** Initial choices when uncontrolled (e.g. `{ reason: 'withdrawn', sub: 'Student asked to withdraw', note: 'Request from the Student Portal: “…”' }` for an accepted request).
   * The Reason box starts with the picked reason's text, then this note on its own line (prototype `pstExit`). */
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
  /** Extra block at the end of the body (the refund question). */
  extra?: ReactNode;
  /** "Mark as exit" is dimmed and can't be pressed (a required question in `extra` is not answered). */
  locked?: boolean;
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

/** The text a picked reason writes into the Reason box (prototype `exAutoTxt`): `Withdrawn · Student asked to withdraw`; Other writes nothing. */
const autoText = (d: Pick<ExitDialogValue, 'reason' | 'sub'>) => {
  const R = d.reason ? exitReasonOf(d.reason) : null;
  return !R || R.text ? '' : R.label + (d.sub ? ` · ${d.sub}` : '');
};
/** Prototype `exAuto`: replaces the text the previous pick wrote with the new pick's text, keeping what the admin typed after it. */
function reAuto(v: string, auto: string, nw: string, other: boolean): string {
  if (other) {
    let x = auto && v.startsWith(auto) ? v.slice(auto.length).replace(/^\n/, '') : v;
    if (x.startsWith('Request from the Student Portal')) x = '';
    return x;
  }
  if (auto && v.startsWith(auto)) return nw + v.slice(auto.length);
  if (!v.trim()) return nw;
  return nw ? `${nw}\n${v}` : v;
}

/**
 * Prototype `pstExit(r)` / `exModal()` (9 Dec 20:46): "Mark as exit" — reason cards, the chosen one slides open with its sub-reasons,
 * then a required "Reason" box filled from the picked reason and sub-reason (Other has no field of its own: you type in Reason).
 * Errors sit inside the card that needs them, under the subtitle when no reason is chosen, or under the Reason box. Built once and updated in place.
 * Arrow keys move between reasons (and select) and between sub-reasons; picking a reason moves focus to its sub-reasons (Other: to the Reason box).
 */
export function ExitDialog({
  name, program, value, defaultValue, onChange, request, error, onConfirm, onCancel, open = true, sound = true, still, autoFocus, inline, inlineHeight, extra, locked,
}: ExitDialogProps) {
  const [own, setOwn] = useState<ExitDialogValue>(() => {
    const v = { ...EMPTY_EXIT_VALUE, ...defaultValue };
    const a = autoText(v);
    return { ...v, note: a + (defaultValue?.note ? `${a ? '\n' : ''}${defaultValue.note}` : '') };
  });
  const auto = useRef(autoText(own));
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

  const box = useRef<HTMLTextAreaElement>(null);
  // Prototype exSync(focus): after a pick, focus the Reason box for Other, else the chosen / first sub-reason, else the reason itself.
  const focusCard = useCallback(() => {
    later(() => {
      const c = grp.current?.querySelector('.ex-r.on');
      const other = c?.getAttribute('data-r') === 'other';
      const t = other ? box.current : c && (c.querySelector('.ex-sub.on') || c.querySelector('.ex-sub'));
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

  const withAuto = (n: ExitDialogValue): ExitDialogValue => {
    const nw = autoText(n);
    const note = reAuto(n.note, auto.current, nw, n.reason === 'other');
    auto.current = nw;
    return { ...n, note };
  };
  const pickReason = (id: ExitReasonId) => {
    set(withAuto(d.reason !== id ? { ...d, reason: id, sub: null } : d));
    setErr(null);
    focusCard();
  };
  const pickSub = (s: string) => { set(withAuto({ ...d, sub: s })); setErr(null); };

  const confirm = () => {
    if (busy) return;
    const R = d.reason ? exitReasonOf(d.reason) : null;
    const txt = d.note.trim();
    const msg = !R ? 'Pick a reason.' : R.subs.length && !d.sub ? 'Pick what happened.' : !txt ? 'Enter a reason.' : '';
    if (msg) {
      setErr({ for: R && !txt && !(R.subs.length && !d.sub) ? 'note' : d.reason || 'none', msg });
      const g = grp.current;
      ((!R ? g?.querySelector('.ex-rb') : R.subs.length && !d.sub ? g?.querySelector('.ex-r.on .ex-sub') : box.current) as HTMLElement | null)?.focus();
      return;
    }
    const result: ExitDialogResult = { reason: R!.id, sub: R!.subs.length ? d.sub : null, other: R!.text ? txt.split('\n')[0].slice(0, 120) : '', note: txt };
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
      actions={[{ label: 'Cancel', onClick: onCancel, disabled: busy, saves: true /* prototype: this Cancel runs code (`S.exD=null`), so it counts as a save and the side profile stays closed */ }, { label: 'Mark as exit', variant: 'danger', onClick: confirm, disabled: busy || locked, className: locked ? '!bg-red-600 !text-white !opacity-50 pointer-events-none !cursor-not-allowed' : undefined }]}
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
                  <span className="block text-xs text-grey-600 mt-0.5">{R.text ? 'Write the reason in the Reason box below.' : R.help}</span>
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
                  {errOf(R.id)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <label className="block mt-4 text-sm font-medium text-grey-800">
        Reason <span className="text-red-600" aria-hidden="true">*</span>
        <textarea ref={box} data-exn rows={3} dir="auto" required aria-required="true" className={clsx('ex-in ex-ta mt-1.5', err?.for === 'note' && 'err')} placeholder="Why is the participant leaving the program?" value={d.note}
          onChange={(e) => { set({ ...d, note: e.target.value }); if (e.target.value.trim() && err) setErr(null); }} />
      </label>
      {errOf('note')}
      {extra}
    </Modal>
  );
}
