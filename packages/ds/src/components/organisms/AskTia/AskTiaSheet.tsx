import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { clsx } from 'clsx';
import './AskTia.css';
import { TiaVi } from './icons';
import { useTiaUi } from './tiaUi';

export interface TiaQuestion { q: string; opts: string[] }
export interface TiaAskSheetProps {
  /** One or more questions; each has suggested answers and a free "Else" line. */
  questions: TiaQuestion[];
  /** An answer was picked or typed (the app shows it as a user bubble). */
  onAnswer?: (answer: string, index: number) => void;
  /** The last question was answered; all the answers. */
  onDone: (answers: string[]) => void;
  /** Dismissed (× or Esc) before the end. */
  onCancel: () => void;
}
/**
 * Claude-style question sheet (v1.3): Tia asks, the admin picks a suggested answer (1–9, ↑↓, Enter) or types their own under "Else".
 * It replaces the composer (`TiaComposer`'s `sheet` slot).
 */
export function TiaAskSheet({ questions, onAnswer, onDone, onCancel }: TiaAskSheetProps) {
  const ui = useTiaUi();
  const [i, setI] = useState(0);
  const [text, setText] = useState('');
  const answers = useRef<string[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const inp = useRef<HTMLInputElement>(null);
  const x = questions[i];
  useEffect(() => { ui.sound('tick'); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const t = window.setTimeout(() => (root.current?.querySelector<HTMLElement>('.sh-l>button') ?? inp.current)?.focus(), 30); return () => window.clearTimeout(t); }, [i]);

  const choose = (raw: string) => {
    const v = String(raw).trim();
    if (!v) return;
    answers.current.push(v);
    onAnswer?.(v, i);
    if (i < questions.length - 1) { setI(i + 1); setText(''); } else onDone(answers.current);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onCancel(); return; }
    const items = [...(root.current?.querySelectorAll<HTMLElement>('.sh-l>button') ?? []), inp.current].filter(Boolean) as HTMLElement[];
    const ix = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      items[(ix + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
      ui.sound('tick');
      return;
    }
    if (e.key === 'Enter' && document.activeElement === inp.current) { e.preventDefault(); choose(text); return; }
    if (document.activeElement !== inp.current && /^[1-9]$/.test(e.key)) {
      const n = +e.key - 1;
      if (n < x.opts.length) { e.preventDefault(); choose(x.opts[n]); } else if (n === x.opts.length) { e.preventDefault(); inp.current?.focus(); }
    }
  };
  return (
    <div ref={root} className="tx-sheet" role="dialog" aria-label="Tia has a question" onKeyDown={onKey}>
      <div className="sh-h">
        <span className="sh-q">{x.q}</span>
        <span className="sh-n">{questions.length > 1 ? `${i + 1} of ${questions.length}` : ''}</span>
        <button type="button" className="sh-x" aria-label="Dismiss" data-tip="Dismiss (Esc)" onClick={onCancel}><TiaVi name="x" size={14} /></button>
      </div>
      <div className="sh-l" role="listbox" aria-label="Suggested answers">
        {x.opts.map((o, k) => (
          <button key={o} type="button" role="option" onClick={() => choose(o)} onMouseEnter={(e) => ui.lookAt(e.currentTarget)}>
            <b>{k + 1}</b><span>{o}</span><i><TiaVi name="arrow" size={14} /></i>
          </button>
        ))}
        <div className="sh-else">
          <b>{x.opts.length + 1}</b>
          <input ref={inp} placeholder="Else — type your own answer" aria-label="Else, type your own answer" maxLength={120} autoComplete="off" value={text} onChange={(e) => setText(e.target.value)} />
          <button type="button" className="sh-go" aria-label="Send answer" disabled={!text.trim()} onClick={() => choose(text)}><TiaVi name="send" size={14} /></button>
        </div>
      </div>
      <div className="sh-f">1–{x.opts.length + 1} to pick · ↑↓ to move · Esc to cancel</div>
    </div>
  );
}

export interface TiaFileCardProps {
  name: string;
  /** `up` = uploading with `progress`, `ok` = ready, `bad` = refused (wrong type, too large), `fail` = upload failed (Retry). */
  state: 'up' | 'ok' | 'bad' | 'fail';
  progress?: number;
  /** The grey line: "Uploading… 51%", "420 KB", or the reason. */
  message: string;
  onRemove?: () => void;
  onRetry?: () => void;
  /** Icon of a good file: `file` (PDF) or `task` (sheet). */
  icon?: string;
}
/** The attached PDF above the box (Attach PDF states: uploading, ready, refused, failed). */
export function TiaFileCard({ name, state, progress = 0, message, icon = 'file', onRemove, onRetry }: TiaFileCardProps) {
  return (
    <div className={clsx('tx-file', state)} role="status">
      <span className="tx-fic"><TiaVi name={state === 'bad' || state === 'fail' ? 'warn' : icon} size={18} /></span>
      <span className="tx-fm"><b>{name}</b><span>{message}</span>{state === 'up' ? <span className="tx-fbar"><i style={{ width: `${progress}%` }} /></span> : null}</span>
      {state === 'fail' ? <button type="button" className="tx-fr" onClick={onRetry}>Retry</button> : null}
      <button type="button" className="tx-fx" aria-label={`Remove ${name}`} onClick={onRemove}><TiaVi name="x" size={12} /></button>
    </div>
  );
}
