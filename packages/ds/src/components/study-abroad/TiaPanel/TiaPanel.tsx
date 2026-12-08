import { useEffect, useRef, useState, type ReactNode } from 'react';
import { TypeText } from '../TypeText';
import { EligibilityChip } from '../EligibilityChip';
import { SaLogo } from '../_shared/SaLogo';
import type { Eligibility, School } from '../_shared/saData';
import fullImg from '../_shared/assets/tia-full.webp';
import { TiaStatus, type TiaState } from './TiaRing';
import '../_shared/sa-base.css';
import './TiaPanel.css';

export interface TiaResult {
  /** Program name. */
  name: string;
  /** School shown with its logo. */
  school: School;
  /** Eligibility for the selected student, when there is one. */
  eligibility?: Pick<Eligibility, 'k' | 'label'>;
}

export interface TiaMessage {
  from: 'user' | 'tia';
  /** User lines (one bubble, one line each). */
  lines?: string[];
  /** Tia status (ring + label above the text). */
  state?: TiaState;
  label?: string;
  tone?: 'busy' | 'warn' | 'ok' | 'normal';
  /** Steps already done, shown with a tick. */
  steps?: string[];
  /** Tia's text. */
  text?: string;
  /** Tia's question or answer, typed out when the panel has `typing` on. */
  reply?: string;
  /** The message is leaving (fades out before the next question). */
  leaving?: boolean;
  /** Matching programs shown as cards. */
  results?: TiaResult[];
  /** Total shown on the "Show all" button. */
  total?: number;
  /** Quick answers under the message. */
  chips?: string[];
  /** A single call-to-action button under the message. */
  action?: string;
}

export interface TiaPanelProps {
  /** Conversation. Empty shows the welcome view. */
  messages?: TiaMessage[];
  /** Text in the input. */
  input?: string;
  /** Disables sending while Tia works. */
  busy?: boolean;
  onInput?: (value: string) => void;
  onSend?: () => void;
  onClose?: () => void;
  onNewChat?: () => void;
  /** Called by the "Find programs" button and the chips. */
  onChip?: (label: string) => void;
  onShowAll?: () => void;
  /** Draw in the story frame instead of fixed to the right edge. */
  inline?: boolean;
  /** Type the greeting and replies out (the Tia kit's `TypeText`) and fade the welcome content in after 1.5 s. Off: text is shown final. */
  typing?: boolean;
  /** Called by the call-to-action button of a message (its label). */
  onAction?: (label: string) => void;
  /** Tia is helping: the panel background shifts colour (aurora). */
  working?: boolean;
  /** Phase of Tia's work (`asking`, `doing`, `success`): the aurora speeds up while she searches. */
  phase?: string;
  /** Distance from the top in px when the panel is fixed to the page (under the search bar). */
  top?: number;
  children?: ReactNode;
}

const TICK = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>;
const MENU = <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--c-primary-1000)" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18" /></svg>;
const PLUS = <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--c-primary-1000)" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M6 12h12M12 18V6" /></svg>;
const CLOSE = <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--c-primary-1000)" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>;
const ATTACH = <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--c-primary-700)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5" /><path d="m12.2 11.8-1.4 1.4a2 2 0 0 0 2.8 2.8l2.2-2.2a4 4 0 0 0-5.7-5.7l-2.4 2.4" /></svg>;
const SEND = <svg width="24" height="24" viewBox="0 0 24 24" fill="var(--c-primary-1000)" aria-hidden="true"><path d="M7.4 6.3 15.9 3.5c3.8-1.3 5.9.8 4.6 4.6l-2.8 8.5c-1.9 5.7-5 5.7-6.9 0l-.8-2.5-2.5-.8c-5.7-1.9-5.7-5 0-6.9Z" /><path d="M10.6 13.6 14.2 10" stroke="var(--c-white)" strokeWidth="1.5" strokeLinecap="round" /></svg>;

/** Tia chat panel on the right of the Finder: welcome view with "Find programs", the conversation, and the input bar (`TiaPanel`). */
export function TiaPanel({ messages = [], input = '', busy, onInput, onSend, onClose, onNewChat, onChip, onShowAll, inline, typing, onAction, top, working, phase }: TiaPanelProps) {
  const empty = messages.length === 0;
  const [ready, setReady] = useState(!typing);
  const [go, setGo] = useState(!typing);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!typing || !empty || ready) return; const t = setTimeout(() => setReady(true), 1500); return () => clearTimeout(t); }, [typing, empty, ready]);
  useEffect(() => { if (!typing || !ready) return; const t = setTimeout(() => setGo(true), 550); return () => clearTimeout(t); }, [typing, ready]);
  useEffect(() => {
    const b = body.current;
    if (!b || typeof b.scrollTo !== 'function') return;
    const rm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    b.scrollTo({ top: b.scrollHeight, behavior: rm ? 'auto' : 'smooth' });
  }, [messages]);
  return (
    <aside className={'sa-root tk-panel' + (working ? ' busy' : '')} data-phase={phase || ''} style={inline ? { position: 'static', width: '100%', height: '100%', animation: 'none' } : top ? { top } : undefined} aria-label="Tia - Your Ai Assistant">
      <header className="tk-head">
        <button type="button" className="tk-ib" aria-label="Menu">{MENU}</button>
        <h2>Tia - Your Ai Assistant</h2>
        <button type="button" className="tk-ib" aria-label="New chat" onClick={onNewChat}>{PLUS}</button>
        <button type="button" className="tk-ib" aria-label="Close" onClick={onClose}>{CLOSE}</button>
      </header>
      <div className="tk-body" ref={body}>
        {empty ? (
          <div className="tk-empty">
            <div className="tk-hero"><img src={fullImg} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /></div>
            <p className="tk-greet" role="status" aria-label="I’m here to find the best program for you">{typing ? (go ? <TypeText text="I’m here to find the best program for you" speed={32} /> : ' ') : 'I’m here to find the best program for you'}</p>
            <p className={'tk-sub' + (ready ? ' in' : '')}>Answer a few quick questions and I’ll set the filters and find the best programs.</p>
            <div className={'tk-chips' + (ready ? ' in' : '')}><button type="button" className="tk-sug go start" onClick={() => onChip?.('Find programs')}>Find programs</button></div>
          </div>
        ) : (
          <div className="tk-chat" aria-live="polite">
            {messages.map((m, i) => m.from === 'user' ? (
              <div key={i} className={'tk-u' + (m.leaving ? ' tk-leave' : '')}>{(m.lines ?? []).map((l, j) => <div key={j}>{l}</div>)}</div>
            ) : (
              <div key={i} className={'tk-t' + (m.leaving ? ' tk-leave' : '')}>
                {m.label && <TiaStatus state={m.state} label={m.label} tone={m.tone} />}
                {m.steps && m.steps.length > 0 && <ul className="tk-steps">{m.steps.map((st, j) => <li key={j}><span className="tk-ok">{TICK}</span>{st}</li>)}</ul>}
                {m.reply && <p>{typing ? <TypeText text={m.reply} speed={45} /> : m.reply}</p>}
                {m.text && <p>{typing ? <TypeText text={m.text} caret={false} /> : m.text}</p>}
                {m.results && (
                  <div className="tk-res">
                    {m.results.map((r, j) => (
                      <button type="button" key={j} className="tk-card">
                        <SaLogo school={r.school} size={32} />
                        <span className="col f1 minw0"><span className="tk-pn ell">{r.name}</span><span className="tk-sn ell">{r.school.name}</span>{r.eligibility && <span className="tk-el"><EligibilityChip eligibility={r.eligibility} short /></span>}</span>
                      </button>
                    ))}
                    <button type="button" className="tk-all" onClick={onShowAll}>Show all {m.total ?? m.results.length} results</button>
                  </div>
                )}
                {m.action && <div><button type="button" className="tk-all inline" onClick={() => onAction?.(m.action as string)}>{m.action}</button></div>}
                {m.chips && <div className="tk-follow">{m.chips.map((c) => <button type="button" key={c} className="tk-sug go sm" onClick={() => onChip?.(c)}>{c}</button>)}</div>}
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="tk-foot">
        <form className="tk-form" onSubmit={(e) => { e.preventDefault(); onSend?.(); }} autoComplete="off">
          {ATTACH}
          <input value={input} onChange={(e) => onInput?.(e.target.value)} placeholder="Ask TIA Anything.." aria-label="Ask TIA Anything" />
          <button type="submit" className="tk-ib" aria-label="Send" disabled={busy}>{SEND}</button>
        </form>
      </div>
    </aside>
  );
}
