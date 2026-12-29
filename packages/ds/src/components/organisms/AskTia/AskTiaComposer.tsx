import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { clsx } from 'clsx';
import './AskTia.css';
import { TiaIcons as I, TiaVi } from './icons';
import { reducedMotion } from './tiaKit';

/** Sounds the composer asks for (the app plays them). */
export type TiaSound = 'send' | 'done' | 'micOn' | 'micOff' | 'tick' | 'nope' | 'stop';

export interface TiaComposerHandle {
  focus: () => void;
  /** The empty-send shake. */
  nudge: () => void;
  /** Heights (0–1) of the 18 waveform bars while dictating. */
  setLevels: (levels: ArrayLike<number>) => void;
}

export interface TiaComposerProps {
  value: string;
  onChange: (value: string) => void;
  /** Enter / the send button with text, or a "/" command picked. The box is already cleared. */
  onSend: (text: string) => void;
  /** The stop button while Tia works. */
  onStop?: () => void;
  /** Tia is working: the send button becomes the spinning stop button and the border light runs faster. */
  busy?: boolean;
  /** Dictation is on: the waveform shows and the mic is pressed. */
  recording?: boolean;
  /** Rotating placeholder lines; the first one rests when idle. Default: "Ask TIA anything…". */
  hints?: string[];
  /** Everything the "/" menu can list. */
  commands?: string[];
  onMic?: () => void;
  onAttach?: () => void;
  /** The box got focus (Tia's eyes follow it). */
  onFocusBox?: (el: HTMLElement) => void;
  onSound?: (kind: TiaSound) => void;
  /** The context chip above the box (`TiaContextChip`). */
  context?: ReactNode;
  /** The attached PDF card (`TiaFileCard`) between the context chip and the box. */
  file?: ReactNode;
  /** A PDF is attached and uploaded: the box can send without text. */
  fileReady?: boolean;
  /** Tia is asking a question: the bottom sheet (`TiaAskSheet`) replaces the box. */
  sheet?: ReactNode;
  className?: string;
}

const CMD_IC: Record<string, string> = { Summary: '☀', Show: '≡', Overdue: '⏱', Add: '+', Summarize: '✦', Draft: '✎', Set: '◷', Assign: '⇄' };
/** v1.9: an icon per command. */
const CMD_VI: Record<string, string> = {
  'Add Lead': 'user', 'Add Participant': 'user', 'Add Appointment': 'cal', 'Add Task': 'task', 'Add Reminder': 'bell', 'Add Placement': 'building', 'Add Invoice': 'receipt', 'Import placements': 'upload', 'Import leads': 'upload', 'Import participants': 'upload',
  'Show qualified leads': 'user', 'Overdue follow-ups': 'clock', 'Download a table': 'download',
};
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The context chip: "Context: <b>Omar Khaled · #9847253</b>" with an x to drop it. */
export function TiaContextChip({ children, onDrop }: { children: ReactNode; onDrop?: () => void }) {
  return (
    <span className="tx-ctx">Context: <b>{children}</b>
      <button type="button" aria-label="Drop context" title="Drop context" onClick={onDrop}>{I.x}</button>
    </span>
  );
}

/**
 * The footer of the column: context chip, the composer and its hint row.
 * Tia-light conic border on focus (faster while busy), rotating placeholders, a box that grows to 5 lines, Enter sends / Shift+Enter breaks the line,
 * mic ↔ send morph, send fly, empty-send shake, spinning stop button, dictation waveform and the "/" command menu.
 */
export const TiaComposer = forwardRef<TiaComposerHandle, TiaComposerProps>(function TiaComposer(
  { value, onChange, onSend, onStop, busy, recording, hints = ['Ask TIA anything…'], commands = [], onMic, onAttach, onFocusBox, onSound, context, file, fileReady, sheet, className }, ref,
) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const bars = useRef<HTMLElement[]>([]);
  const [shake, setShake] = useState(false);
  const [sent, setSent] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdOn, setCmdOn] = useState(0);
  const has = !!value.trim() || !!fileReady;
  const sound = (k: TiaSound) => onSound?.(k);

  const nudge = () => { setShake(false); window.requestAnimationFrame(() => setShake(true)); sound('nope'); window.setTimeout(() => setShake(false), 400); ta.current?.focus(); };
  useImperativeHandle(ref, () => ({
    focus: () => ta.current?.focus(),
    nudge,
    setLevels: (l) => bars.current.forEach((b, i) => b?.style.setProperty('--h', String(l[i] ?? 0))),
  }));

  useLayoutEffect(() => { const t = ta.current; if (!t) return; t.style.height = 'auto'; t.style.height = `${Math.min(t.scrollHeight, 132)}px`; }, [value]);

  /* rotating placeholder */
  const [phI, setPhI] = useState(0);
  const [leaving, setLeaving] = useState<string | null>(null);
  const hintKey = hints.join('\n');
  const phIdx = Math.min(phI, hints.length - 1);
  useEffect(() => { setPhI(0); setLeaving(null); }, [hintKey]);
  useEffect(() => {
    if (reducedMotion() || hints.length < 2) return undefined;
    const t = window.setInterval(() => {
      if (has) return;
      setPhI((i) => { setLeaving(hints[Math.min(i, hints.length - 1)]); window.setTimeout(() => setLeaving(null), 300); return (i + 1) % hints.length; });
    }, 3400);
    return () => window.clearInterval(t);
  }, [hintKey, has]); // eslint-disable-line react-hooks/exhaustive-deps

  /* "/" commands */
  const t = value.startsWith('/') ? value.slice(1).toLowerCase().trim() : '';
  const items = value.startsWith('/') && !busy ? commands.filter((c) => c.toLowerCase().includes(t)) : [];
  const menu = cmdOpen && value.startsWith('/') && !busy;
  const on = Math.min(cmdOn, Math.max(0, items.length - 1));
  const pick = (i: number) => { const c = items[i]; if (!c) return; onChange(''); setCmdOpen(false); sentFx(); onSend(c); };
  function sentFx() { sound('send'); setSent(true); window.setTimeout(() => setSent(false), 460); }
  const openedRef = useRef(false);
  useEffect(() => { if (menu && !openedRef.current && items.length) sound('tick'); openedRef.current = menu; }, [menu]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = () => {
    if (busy) { onStop?.(); sound('stop'); return; }
    const v = value.trim();
    if (submitEmpty()) return;
    if (!v) { nudge(); return; }
    onChange(''); setCmdOpen(false); sentFx(); onSend(v);
  };
  const submitEmpty = () => { if (!busy && !value.trim() && fileReady) { sentFx(); onSend(''); return true; } return false; };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (menu && items.length) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setCmdOn((on + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length); sound('tick'); return; }
      if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); pick(on); return; }
    }
    if (e.key === 'Escape' && menu) { e.preventDefault(); e.stopPropagation(); onChange(''); setCmdOpen(false); return; }
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); }
  };

  return (
    <div className={clsx('tx-foot', sheet && 'asking', className)}>
      {sheet}
      <div id="tiaCtx">{context}</div>
      <div id="tiaFileBox">{file}</div>
      {menu ? (
        <div className="tx-cmd" role="listbox" aria-label="Commands">
          <h5>Commands</h5>
          {items.length ? items.map((c, i) => {
            const k = c.split(' ')[0];
            const m = t ? new RegExp(`(${esc(t)})`, 'i').exec(c) : null;
            return (
              <button key={c} type="button" role="option" id={`tiaCmd${i}`} className={i === on ? 'on' : ''} aria-selected={i === on} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(i)}>
                <i>{CMD_VI[c] ? <TiaVi name={CMD_VI[c]} size={14} /> : CMD_IC[k] || '›'}</i>
                <span>{m ? <>{c.slice(0, m.index)}<mark>{m[1]}</mark>{c.slice(m.index + m[1].length)}</> : c}</span>
              </button>
            );
          }) : <p className="tx-note" style={{ padding: '4px 10px 8px', margin: 0 }}>No command matches “{t}”. Press Enter to ask Tia anyway.</p>}
        </div>
      ) : null}
      <form id="tiaFrm" className={clsx('tx-inp', has && 'has', busy && 'busy', recording && 'rec', shake && 'shake', sent && 'sent')} onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <button type="button" className="tx-ib tx-clip" aria-label="Attach files" data-tip="Attach PDF, Excel or CSV files" onClick={onAttach}>{I.clip}</button>
        <div className="tx-tw">
          <textarea data-noph
            ref={ta} id="tiaQ" dir="auto" rows={1} aria-label="Message Tia" autoComplete="off" value={value} aria-activedescendant={menu && items.length ? `tiaCmd${on}` : undefined}
            onChange={(e) => { onChange(e.target.value); setCmdOpen(e.target.value.startsWith('/')); }}
            onFocus={(e) => onFocusBox?.(e.currentTarget)} onBlur={() => window.setTimeout(() => setCmdOpen(false), 120)} onKeyDown={onKey}
          />
          <div className="tx-ph" aria-hidden="true">
            {leaving ? <span key={`o${leaving}`} className="out">{leaving}</span> : null}
            <span key={`i${phIdx}`}>{hints[phIdx]}</span>
          </div>
        </div>
        <div className="tx-wave" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} ref={(el) => { if (el) bars.current[i] = el; }} />)}</div>
        <div className="tx-act2">
          <button type="button" className="tx-mic" aria-label={recording ? 'Stop listening' : 'Speak to Tia'} data-tip={recording ? 'Stop listening' : 'Speak to Tia'} onClick={onMic}>{I.mic}</button>
          <button type="submit" className={clsx('tx-send', busy && 'stop', sent && 'fly')} aria-label={busy ? 'Stop' : 'Send'} disabled={!busy && !has}>{busy ? I.stop : I.send}</button>
        </div>
      </form>
      <div className="tx-hintrow"><span><kbd>/</kbd> commands · <kbd>Shift</kbd>+<kbd>Enter</kbd> new line</span><span><kbd>Esc</kbd> close</span></div>
    </div>
  );
});
