import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { TiaIcon } from './icons';
import { tiaSound } from './sounds';
import type { TiaContext, TiaPhase } from './types';

const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const CMD_IC: Record<string, string> = { Summary: '☀', Show: '≡', Overdue: '⏱', Add: '+', Summarize: '✦', Draft: '✎', Set: '◷', Assign: '⇄' };
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

/** The chip above the composer: what Tia is looking at (a lead, selected rows). */
export function TiaContextChip({ context, onDrop }: { context?: TiaContext; onDrop?: () => void }) {
  if (!context) return null;
  return (
    <span className="tx-ctx">
      {context.prefix ?? 'Context: '}<b>{context.label}</b>
      <button type="button" aria-label="Drop context" title="Drop context" onClick={onDrop}><TiaIcon name="x" /></button>
    </span>
  );
}

export interface TiaComposerHandle {
  /** Focus the box. */
  focus: () => void;
  /** Shake the box (empty send, no microphone) and play the "nope" sound. */
  nudge: () => void;
  /** Move the live waveform bars (0 … 1, 18 of them). */
  setLevels: (levels: ArrayLike<number>) => void;
}

export interface TiaComposerProps {
  value: string;
  onValueChange?: (v: string) => void;
  /** Enter / the send button with text. */
  onSubmit?: (text: string) => void;
  /** The send button while Tia is busy (it is the stop button then). */
  onStop?: () => void;
  /** Tia is busy: the light runs round the box, the send button becomes Stop. */
  busy?: TiaPhase | null;
  /** The microphone is dictating: waveform shown. */
  recording?: boolean;
  onMic?: () => void;
  onAttach?: () => void;
  /** Context chip. */
  context?: TiaContext;
  onDropContext?: () => void;
  /** The things Tia can do here: the rotating hints and the "/" commands. */
  commands?: string[];
  /** A command was picked from the "/" list. */
  onCommand?: (c: string) => void;
  /** Panel is on screen: the hints rotate only then. Default true. */
  active?: boolean;
  /** Force reduced motion (stories); default: the browser setting. */
  reduced?: boolean;
  /** Focus the box when the panel opens (the prototype does, after 100 ms). */
  autoFocus?: boolean;
  /** Extra node at the very top of the footer (stories). */
  children?: ReactNode;
}

/** The footer of the panel (`.tx-foot`): context chip, "/" commands list, the composer (Tia's light on focus, rotating hints, mic ↔ send morph, live waveform, sounds) and the keyboard hint row. */
export const TiaComposer = forwardRef<TiaComposerHandle, TiaComposerProps>(function TiaComposer(
  { value, onValueChange, onSubmit, onStop, busy = null, recording = false, onMic, onAttach, context, onDropContext, commands = [], onCommand, active = true, reduced, autoFocus, children }, ref,
) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const bars = useRef<HTMLElement[]>([]);
  const has = !!value.trim();
  const rm = reduced ?? reducedMotion();
  const [shake, setShake] = useState(false);
  const [sent, setSent] = useState(false);
  const [fly, setFly] = useState(false);
  const [cmdOn, setCmdOn] = useState(0);
  const [cmdDismissed, setCmdDismissed] = useState(false);

  /* rotating hint: "Ask TIA anything…" then the commands, one every 3.4 s */
  const hints = ['Ask TIA anything…', ...commands.filter((x) => !/^Add (Task|Invoice)$/.test(x)).map((x) => x + '…')];
  const hintKey = hints.join('|');
  const [phI, setPhI] = useState(0);
  const [prev, setPrev] = useState<string | null>(null);
  useEffect(() => { setPhI(0); setPrev(null); }, [hintKey]);
  useEffect(() => {
    if (rm || !active || has) return;
    const t = window.setInterval(() => {
      setPhI((i) => {
        setPrev(hints[Math.min(i, hints.length - 1)] ?? null);
        window.setTimeout(() => setPrev(null), 300);
        return (i + 1) % hints.length;
      });
    }, 3400);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rm, active, has, hintKey]);
  const hint = hints[Math.min(phI, hints.length - 1)] ?? '';

  /* auto-grow */
  useLayoutEffect(() => {
    const el = ta.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 132) + 'px';
  }, [value]);

  /* "/" commands */
  const t = value.startsWith('/') ? value.slice(1).toLowerCase().trim() : null;
  const cmdItems = t === null || busy ? [] : commands.filter((c) => c.toLowerCase().includes(t));
  const cmdOpen = t !== null && !busy && !cmdDismissed;
  useEffect(() => { if (t === null) setCmdDismissed(false); }, [t]);
  useEffect(() => { setCmdOn((i) => Math.min(i, Math.max(cmdItems.length - 1, 0))); }, [cmdItems.length]);
  const wasOpen = useRef(false);
  useEffect(() => { if (cmdOpen && cmdItems.length && !wasOpen.current) tiaSound('tick'); wasOpen.current = cmdOpen; }, [cmdOpen, cmdItems.length]);

  useEffect(() => {
    if (!autoFocus || !active) return;
    const t = window.setTimeout(() => ta.current?.focus(), 100);
    return () => window.clearTimeout(t);
  }, [autoFocus, active]);

  const nudge = useCallback(() => {
    setShake(false);
    requestAnimationFrame(() => setShake(true));
    tiaSound('nope');
    window.setTimeout(() => setShake(false), 400);
    ta.current?.focus();
  }, []);
  const sentFx = () => {
    tiaSound('send');
    setFly(true); setSent(true);
    window.setTimeout(() => { setFly(false); setSent(false); }, 460);
  };
  useImperativeHandle(ref, () => ({
    focus: () => ta.current?.focus(),
    nudge,
    setLevels: (lv) => bars.current.forEach((b, i) => b?.style.setProperty('--h', String(Number(lv[i] ?? 0).toFixed(2)))),
  }), [nudge]);

  const pick = (i: number) => {
    const c = cmdItems[i];
    if (!c) return;
    onValueChange?.('');
    sentFx();
    onCommand?.(c);
  };
  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (busy) { onStop?.(); tiaSound('stop'); return; }
    const v = value.trim();
    if (!v) { nudge(); return; }
    onValueChange?.('');
    sentFx();
    onSubmit?.(v);
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (cmdOpen && cmdItems.length) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        setCmdOn((cmdOn + (e.key === 'ArrowDown' ? 1 : -1) + cmdItems.length) % cmdItems.length);
        tiaSound('tick');
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); pick(cmdOn); return; }
    }
    if (e.key === 'Escape' && cmdOpen) { e.preventDefault(); e.stopPropagation(); onValueChange?.(''); setCmdDismissed(true); return; }
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); }
  };
  const hl = (c: string) => {
    if (!t) return esc(c);
    return esc(c).replace(new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'i'), '<mark>$1</mark>');
  };

  return (
    <div className="tx-foot">
      {children}
      <div id="tiaCtx"><TiaContextChip context={context} onDrop={onDropContext} /></div>
      <div className="tx-cmd" id="tiaCmd" role="listbox" aria-label="Commands" hidden={!cmdOpen}>
        {cmdOpen && !cmdItems.length ? (
          <>
            <h5>Commands</h5>
            <p className="tx-note" style={{ padding: '4px 10px 8px', margin: 0 }}>No command matches “{t}”. Press Enter to ask Tia anyway.</p>
          </>
        ) : cmdOpen ? (
          <>
            <h5>Commands</h5>
            {cmdItems.map((c, i) => (
              <button key={c} type="button" role="option" id={`tiaCmd${i}`} className={i === cmdOn ? 'on' : ''} aria-selected={i === cmdOn} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(i)}>
                <i>{CMD_IC[c.split(' ')[0]] ?? '›'}</i><span dangerouslySetInnerHTML={{ __html: hl(c) }} />
              </button>
            ))}
          </>
        ) : null}
      </div>
      <form className={clsx('tx-inp', has && 'has', busy && 'busy', recording && 'rec', shake && 'shake', sent && 'sent')} id="tiaFrm" onSubmit={submit}>
        <button type="button" className="tx-ib tx-clip" id="tiaClip" aria-label="Attach PDF" data-tip="Attach PDF" onClick={onAttach}><TiaIcon name="clip" /></button>
        <div className="tx-tw">
          <textarea ref={ta} id="tiaQ" rows={1} aria-label="Message Tia" autoComplete="off" value={value} aria-activedescendant={cmdOpen && cmdItems.length ? `tiaCmd${cmdOn}` : undefined}
            onChange={(e) => { onValueChange?.(e.target.value); setCmdOn(0); }} onKeyDown={onKey} onBlur={() => window.setTimeout(() => setCmdDismissed(true), 120)} onFocus={() => setCmdDismissed(false)} />
          <div className="tx-ph" id="tiaPh" aria-hidden="true">
            {prev !== null && <span key={'p' + prev} className="out">{prev}</span>}
            <span key={'c' + hint}>{hint}</span>
          </div>
        </div>
        <div className="tx-wave" id="tiaWave" aria-hidden="true">
          {Array.from({ length: 18 }, (_, i) => <i key={i} ref={(el) => { if (el) bars.current[i] = el; }} />)}
        </div>
        <div className="tx-act2">
          <button type="button" className="tx-mic" id="tiaMicB" aria-label={recording ? 'Stop listening' : 'Speak to Tia'} data-tip={recording ? 'Stop listening' : 'Speak to Tia'} onClick={onMic}><TiaIcon name="mic" /></button>
          <button className={clsx('tx-send', busy && 'stop', fly && 'fly')} id="tiaSend" aria-label={busy ? 'Stop' : 'Send'} disabled={!busy && !has} type="submit"><TiaIcon name={busy ? 'stop' : 'send'} /></button>
        </div>
      </form>
      <div className="tx-hintrow"><span><kbd>/</kbd> commands · <kbd>Shift</kbd>+<kbd>Enter</kbd> new line</span><span><kbd>Esc</kbd> close</span></div>
    </div>
  );
});
