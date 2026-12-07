import type { ReactNode } from 'react';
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
  children?: ReactNode;
}

const TICK = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>;
const MENU = <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--c-primary-1000)" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18" /></svg>;
const PLUS = <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--c-primary-1000)" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M6 12h12M12 18V6" /></svg>;
const CLOSE = <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--c-primary-1000)" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>;
const ATTACH = <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--c-primary-700)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5" /><path d="m12.2 11.8-1.4 1.4a2 2 0 0 0 2.8 2.8l2.2-2.2a4 4 0 0 0-5.7-5.7l-2.4 2.4" /></svg>;
const SEND = <svg width="24" height="24" viewBox="0 0 24 24" fill="var(--c-primary-1000)" aria-hidden="true"><path d="M7.4 6.3 15.9 3.5c3.8-1.3 5.9.8 4.6 4.6l-2.8 8.5c-1.9 5.7-5 5.7-6.9 0l-.8-2.5-2.5-.8c-5.7-1.9-5.7-5 0-6.9Z" /><path d="M10.6 13.6 14.2 10" stroke="var(--c-white)" strokeWidth="1.5" strokeLinecap="round" /></svg>;

/** Tia chat panel on the right of the Finder: welcome view with "Find programs", the conversation, and the input bar (`TiaPanel`). */
export function TiaPanel({ messages = [], input = '', busy, onInput, onSend, onClose, onNewChat, onChip, onShowAll, inline }: TiaPanelProps) {
  const empty = messages.length === 0;
  return (
    <aside className="sa-root tk-panel" style={inline ? { position: 'static', width: '100%', height: '100%', animation: 'none' } : undefined} aria-label="Tia - Your Ai Assistant">
      <header className="tk-head">
        <button type="button" className="tk-ib" aria-label="Menu">{MENU}</button>
        <h2>Tia - Your Ai Assistant</h2>
        <button type="button" className="tk-ib" aria-label="New chat" onClick={onNewChat}>{PLUS}</button>
        <button type="button" className="tk-ib" aria-label="Close" onClick={onClose}>{CLOSE}</button>
      </header>
      <div className="tk-body">
        {empty ? (
          <div className="tk-empty">
            <div className="tk-hero"><img src={fullImg} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /></div>
            <p className="tk-greet">I’m here to find the best program for you</p>
            <p className="tk-sub in">Answer a few quick questions and I’ll set the filters and find the best programs.</p>
            <div className="tk-chips in"><button type="button" className="tk-sug go start" onClick={() => onChip?.('Find programs')}>Find programs</button></div>
          </div>
        ) : (
          <div className="tk-chat" aria-live="polite">
            {messages.map((m, i) => m.from === 'user' ? (
              <div key={i} className="tk-u">{(m.lines ?? []).map((l, j) => <div key={j}>{l}</div>)}</div>
            ) : (
              <div key={i} className="tk-t">
                {m.label && <TiaStatus state={m.state} label={m.label} tone={m.tone} />}
                {m.steps && m.steps.length > 0 && <ul className="tk-steps">{m.steps.map((st, j) => <li key={j}><span className="tk-ok">{TICK}</span>{st}</li>)}</ul>}
                {m.text && <p>{m.text}</p>}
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
                {m.action && <div><button type="button" className="tk-all inline">{m.action}</button></div>}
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
