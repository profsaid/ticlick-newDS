import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { clsx } from 'clsx';
import './AskTia.css';
import { TiaIcons as I } from './icons';
import { TiaAvatar3D } from './TiaAvatar3D';
import { TiaChips } from './AskTiaMessages';
import { reducedMotion } from './tiaKit';

/** Types a text out letter by letter (28 ms each); with reduced motion it shows at once. */
export function useTypeOut(text: string, speed = 28) {
  const [n, setN] = useState(() => (reducedMotion() ? text.length : 0));
  useEffect(() => {
    if (reducedMotion()) { setN(text.length); return undefined; }
    setN(0);
    let i = 0;
    const t = window.setInterval(() => { i += 1; setN(i); if (i >= text.length) window.clearInterval(t); }, speed);
    return () => window.clearInterval(t);
  }, [text, speed]);
  return text.slice(0, n);
}

export interface TiaEmptyStateProps {
  /** Context chips (page dependent). */
  chips: string[];
  onChip?: (text: string) => void;
  onChipHover?: (el: HTMLElement) => void;
  /** "Hey Tia" listening is on: shows the "Listening for “Hey Tia”" line. */
  listening?: boolean;
  greeting?: string;
  /** Load the 3D hero. `false` keeps the still image (stories without WebGL). Default true. */
  hero3d?: boolean;
}
/** A new chat: Tia in 3D, the greeting typed out, the context chips. */
export function TiaEmptyState({ chips, onChip, onChipHover, listening, greeting = 'Hey, how can I help you today?', hero3d = true }: TiaEmptyStateProps) {
  const typed = useTypeOut(greeting);
  return (
    <div className="tx-empty">
      <div><TiaAvatar3D mode="full" active={hero3d} /></div>
      <div className="tx-greet" aria-label={greeting}>{typed}</div>
      {listening ? <div className="tx-hear"><i />Listening for “Hey Tia”</div> : null}
      <TiaChips items={chips} onPick={onChip} onHover={onChipHover} />
    </div>
  );
}

export interface TiaChatItem { t: string; d: string }
/** The history view: Knowledge Base, New Chat, search, the chats (the first one marked when nothing is typed). */
export function TiaHistoryView({ chats, onKnowledgeBase, onNewChat, onOpenChat }: { chats: TiaChatItem[]; onKnowledgeBase?: () => void; onNewChat?: () => void; onOpenChat?: (chat: TiaChatItem) => void }) {
  const [q, setQ] = useState('');
  const v = q.toLowerCase();
  const m = chats.filter((c) => c.t.toLowerCase().includes(v));
  return (
    <>
      <button type="button" className="tx-kbrow" onClick={onKnowledgeBase}>{I.kb}Knowledge Base</button>
      <button type="button" className="tx-kbrow" onClick={onNewChat}>{I.plus}New Chat</button>
      <input className="inp !h-10" placeholder="Search chats" aria-label="Search chats" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="tx-hist">
        {m.length ? m.map((c, i) => <button key={c.t} type="button" className={i === 0 && !v ? 'on' : ''} onClick={() => onOpenChat?.(c)}><span>{c.t}</span><small>{c.d}</small></button>)
          : <p className="tx-note">No conversations match "{q}".</p>}
      </div>
    </>
  );
}

/** Knowledge Base list: search, Add Base, and the empty state. */
export function TiaKnowledgeBase({ onAdd }: { onAdd?: () => void }) {
  return (
    <>
      <div style={{ display: 'flex', gap: 8 }}>
        <input className="inp !h-10" placeholder="Search in knowledge base" aria-label="Search in knowledge base" style={{ flex: 1 }} />
        <button type="button" className="btn btn-p h-10 px-3" onClick={onAdd}>Add Base</button>
      </div>
      <div className="tx-kbe">
        <div className="ill">{I.kb}</div>
        <h3>No Knowledge Base Yet</h3>
        <button type="button" className="btn btn-p h-10 px-4" onClick={onAdd}>Add Knowledge Base</button>
      </div>
    </>
  );
}

/** New Knowledge Base form: name (required), description, agents (none to add), Active switch, Continue / Cancel. */
export function TiaNewKnowledgeBase({ onContinue, onCancel }: { onContinue?: (name: string) => void; onCancel?: () => void }) {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [active, setActive] = useState(true);
  const [bad, setBad] = useState(false);
  return (
    <form className="tx-frm" noValidate style={{ padding: 0 }} onSubmit={(e) => { e.preventDefault(); const n = name.trim(); setBad(!n); if (n) onContinue?.(n); }}>
      <label className={clsx('tx-fld', bad && 'bad')}>
        <span>Knowledge Base Name <span className="tx-req">*</span></span>
        <input className="inp" autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} />
        <span className="tx-er" hidden={!bad}>Name is required</span>
      </label>
      <label className="tx-fld"><span>Description</span><textarea className="inp" placeholder="e.g. What this base covers…" value={desc} onChange={(e) => setDesc(e.target.value)} /></label>
      <div className="tx-fld">
        <span>Agents</span><span className="tx-fh">Pick the agents that answer from this base</span>
        <div className="inp" style={{ height: 40, color: 'var(--c-grey-600)', display: 'flex', alignItems: 'center' }}>No more agents to add.</div>
        <span className="tx-fh">An agent answers only from the bases attached to it.</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 500, color: 'var(--c-grey-1000)' }}>
        Active<button type="button" className="tx-sw" role="switch" aria-checked={active} aria-label="Active" onClick={() => setActive(!active)} />
      </div>
      <div className="tx-act" style={{ padding: 0 }}>
        <button type="submit" className="btn btn-p h-10 px-4">Continue</button>
        <button type="button" className="btn btn-w h-10 px-4" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ floating pieces */
export interface TiaGlowHandle { /** Loudness 0–1: the edge light thickens and blurs with it. */ setLevel: (level: number) => void }
/** The Siri-style light around the screen edge while Tia listens (`fast` while she answers a voice command). */
export const TiaGlow = forwardRef<TiaGlowHandle, { on?: boolean; fast?: boolean }>(function TiaGlow({ on, fast }, ref) {
  const el = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => ({ setLevel: (l) => el.current?.style.setProperty('--lv', l.toFixed(3)) }));
  return <div ref={el} className={clsx('tia-glow', on && 'on', fast && 'fast')} aria-hidden="true"><i className="g2" /><i className="g1" /></div>;
});

/** The daily peek card ("3 follow-ups are overdue today. Want to see them?"). */
export function TiaPeek({ count, onShow, onDismiss }: { count: number; onShow?: () => void; onDismiss?: () => void }) {
  return (
    <div className="tia-peek" role="status">
      <span className="tx-ring"><TiaAvatar3D mode="head" active={false} /></span>
      <div>
        <p><b>{count} follow-up{count > 1 ? 's are' : ' is'} overdue</b> today. Want to see them?</p>
        <button type="button" className="btn btn-p h-8 px-3 !text-xs" onClick={onShow}>Show me</button>
      </div>
      <button type="button" className="tx-x" aria-label="Dismiss" onClick={onDismiss}>{I.x}</button>
    </div>
  );
}

/** "3 selected — Ask Tia about these", pinned under the table's bulk bar. `left` / `bottom` place it (px). */
export function TiaSelectionPill({ count, left, bottom = 24, onAsk, fixed = true }: { count: number; left?: number; bottom?: number; onAsk?: () => void; fixed?: boolean }) {
  return (
    <div className="tia-selpill" role="region" aria-label="Selected leads" style={{ ...(fixed ? {} : { position: 'static', transform: 'none' }), ...(left !== undefined ? { left } : { left: '50%' }), bottom }}>
      <span>{count} selected</span>
      <button type="button" onClick={onAsk}>{I.spark} Ask Tia about these</button>
    </div>
  );
}
