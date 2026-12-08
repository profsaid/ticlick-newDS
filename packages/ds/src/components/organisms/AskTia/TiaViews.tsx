import { useEffect, useState, type FormEvent } from 'react';
import { clsx } from 'clsx';
import { TiaHero } from './TiaRing';
import { TiaIcon } from './icons';
import type { TiaChat } from './types';

const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const TIA_GREETING = 'Hey, how can I help you today?';

/** The greeting, typed letter by letter (28 ms each); with reduced motion it is shown whole. The full sentence is the accessible name. */
function Typed({ text, reduced }: { text: string; reduced: boolean }) {
  const [n, setN] = useState(reduced ? text.length : 0);
  useEffect(() => {
    if (reduced) { setN(text.length); return; }
    setN(0);
    let i = 0;
    const t = window.setInterval(() => { i += 1; setN(i); if (i >= text.length) window.clearInterval(t); }, 28);
    return () => window.clearInterval(t);
  }, [text, reduced]);
  return <>{text.slice(0, n)}</>;
}

export interface TiaEmptyProps {
  /** The things Tia suggests here (changes with the page: general · a lead · selected rows). */
  chips: string[];
  /** "Hey Tia" is on: the green "Listening" line shows. */
  mic?: boolean;
  onRun?: (text: string) => void;
  /** Force reduced motion (stories); default: the browser setting. */
  reduced?: boolean;
}

/** The first screen: Tia, the typed greeting and the suggestions. */
export function TiaEmpty({ chips, mic = false, onRun, reduced }: TiaEmptyProps) {
  const rm = reduced ?? reducedMotion();
  return (
    <div className="tx-empty">
      <div id="tiaAvBox"><TiaHero enter={!rm} /></div>
      <div className="tx-greet" id="tiaGreet" aria-label={TIA_GREETING}><Typed text={TIA_GREETING} reduced={rm} /></div>
      <div className="tx-hear" id="tiaHear" hidden={!mic}><i />Listening for “Hey Tia”</div>
      <div className="tx-chips" id="tiaSc">
        {chips.map((c, i) => <button key={c} type="button" className="tx-c" style={{ animationDelay: `${0.9 + i * 0.04}s` }} onClick={() => onRun?.(c)}>{c}</button>)}
      </div>
    </div>
  );
}

export interface TiaHistoryProps {
  chats: TiaChat[];
  /** Search text to start with (stories show the "No conversations match" line). */
  defaultQuery?: string;
  onOpenChat?: (c: TiaChat) => void;
  onOpenKnowledge?: () => void;
  onNewChat?: () => void;
}

/** The Chats screen: Knowledge Base, New Chat, a search field and the list (the first is current). */
export function TiaHistory({ chats, defaultQuery = '', onOpenChat, onOpenKnowledge, onNewChat }: TiaHistoryProps) {
  const [q, setQ] = useState(defaultQuery);
  const v = q.toLowerCase();
  const m = chats.filter((c) => c.title.toLowerCase().includes(v));
  return (
    <>
      <button type="button" className="tx-kbrow" onClick={onOpenKnowledge}><TiaIcon name="kb" />Knowledge Base</button>
      <button type="button" className="tx-kbrow" onClick={onNewChat}><TiaIcon name="plus" />New Chat</button>
      <input className="inp !h-10" placeholder="Search chats" aria-label="Search chats" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="tx-hist">
        {m.length ? m.map((c, i) => <button key={c.title} type="button" className={i === 0 && !v ? 'on' : ''} onClick={() => onOpenChat?.(c)}><span>{c.title}</span><small>{c.day}</small></button>)
          : <p className="tx-note">No conversations match "{q}".</p>}
      </div>
    </>
  );
}

/** Knowledge Base list: no base yet (the only state the prototype has). */
export function TiaKnowledgeBase({ onAdd }: { onAdd?: () => void }) {
  return (
    <>
      <div style={{ display: 'flex', gap: 8 }}>
        <input className="inp !h-10" placeholder="Search in knowledge base" aria-label="Search in knowledge base" style={{ flex: 1 }} />
        <button type="button" className="btn btn-p h-10 px-3" onClick={onAdd}>Add Base</button>
      </div>
      <div className="tx-kbe">
        <div className="ill"><TiaIcon name="kb" /></div>
        <h3>No Knowledge Base Yet</h3>
        <button type="button" className="btn btn-p h-10 px-4" onClick={onAdd}>Add Knowledge Base</button>
      </div>
    </>
  );
}

export interface TiaKnowledgeFormProps {
  /** Show the "Name is required" error (stories; it also shows after Continue with no name). */
  nameError?: boolean;
  /** Continue with a name. */
  onContinue?: (name: string) => void;
  onCancel?: () => void;
}

/** New Knowledge Base form: name (required), description, agents (none to add), Active switch, Continue / Cancel. */
export function TiaKnowledgeForm({ nameError = false, onContinue, onCancel }: TiaKnowledgeFormProps) {
  const [name, setName] = useState('');
  const [bad, setBad] = useState(nameError);
  const [active, setActive] = useState(true);
  const submit = (e: FormEvent) => { e.preventDefault(); const n = name.trim(); setBad(!n); if (n) onContinue?.(n); };
  return (
    <form className="tx-frm" noValidate style={{ padding: 0 }} onSubmit={submit}>
      <label className={clsx('tx-fld', bad && 'bad')}>
        <span>Knowledge Base Name <span className="tx-req">*</span></span>
        <input className="inp" autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} />
        <span className="tx-er" hidden={!bad}>Name is required</span>
      </label>
      <label className="tx-fld"><span>Description</span><textarea className="inp" placeholder="e.g. What this base covers…" /></label>
      <div className="tx-fld">
        <span>Agents</span>
        <span className="tx-fh">Pick the agents that answer from this base</span>
        <div className="inp" style={{ height: 40, color: 'var(--c-grey-600)', display: 'flex', alignItems: 'center' }}>No more agents to add.</div>
        <span className="tx-fh">An agent answers only from the bases attached to it.</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 500, color: 'var(--c-grey-1000)' }}>
        Active<button type="button" className="tx-sw" role="switch" aria-checked={active} aria-label="Active" onClick={() => setActive(!active)} />
      </div>
      <div className="tx-act" style={{ padding: 0 }}>
        <button className="btn btn-p h-10 px-4">Continue</button>
        <button type="button" className="btn btn-w h-10 px-4" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
