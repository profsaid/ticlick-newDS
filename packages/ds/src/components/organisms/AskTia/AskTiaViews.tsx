import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { clsx } from 'clsx';
import './AskTia.css';
import { TiaIcons as I, TiaVi } from './icons';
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
/** The menu (history view): Settings, Knowledge Base, New Chat, search, the chats (the first one marked when nothing is typed). */
export function TiaHistoryView({ chats, onSettings, onKnowledgeBase, onNewChat, onOpenChat }: { chats: TiaChatItem[]; onSettings?: () => void; onKnowledgeBase?: () => void; onNewChat?: () => void; onOpenChat?: (chat: TiaChatItem) => void }) {
  const [q, setQ] = useState('');
  const v = q.toLowerCase();
  const m = chats.filter((c) => c.t.toLowerCase().includes(v));
  return (
    <>
      <button type="button" className="tx-kbrow" id="tiaSetOpen" onClick={onSettings}>{I.set}Settings</button>
      <button type="button" className="tx-kbrow" id="tiaKbOpen" onClick={onKnowledgeBase}>{I.kb}Knowledge Base</button>
      <button type="button" className="tx-kbrow" id="tiaHNew2" onClick={onNewChat}>{I.plus}New Chat</button>
      <input className="inp !h-10" placeholder="Search chats" aria-label="Search chats" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="tx-hist">
        {m.length ? m.map((c, i) => <button key={c.t} type="button" className={i === 0 && !v ? 'on' : ''} onClick={() => onOpenChat?.(c)}><span>{c.t}</span><small>{c.d}</small></button>)
          : <p className="tx-note">No conversations match "{q}".</p>}
      </div>
    </>
  );
}

export interface TiaSettingItem { id: string; label: string; hint: string; on: boolean; onToggle: () => void }
/** Settings (v1.9): switches for "Hey Tia" voice commands, Read replies aloud and Sound effects. */
export function TiaSettingsView({ items }: { items: TiaSettingItem[] }) {
  return (
    <div className="tx-set" role="group" aria-label="Settings">
      {items.map((s) => (
        <div key={s.id} className="tx-sr">
          <span><b>{s.label}</b><small>{s.hint}</small></span>
          <button type="button" className="tx-sw" role="switch" aria-checked={s.on} aria-label={s.label} id={s.id} onClick={s.onToggle} />
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ floating pieces */
export interface TiaGlowHandle { /** Loudness 0–1: the edge light thickens and blurs with it. */ setLevel: (level: number) => void }
/** The Siri-style light around the Tia box (not the whole screen) while Tia listens (`fast` while she answers a voice command) and, slowly, while she works (`work`). Put it in the panel's `glow` slot. */
export const TiaGlow = forwardRef<TiaGlowHandle, { on?: boolean; fast?: boolean; work?: boolean }>(function TiaGlow({ on, fast, work }, ref) {
  const el = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => ({ setLevel: (l) => el.current?.style.setProperty('--lv', l.toFixed(3)) }));
  return <div ref={el} id="tia-glow" className={clsx('tia-glow', on && 'on', fast && 'fast', work && 'work')} aria-hidden="true"><i className="g2" /><i className="g1" /></div>;
});

/** The tip under the menu button after "Hey Tia" is switched on: "I'm listening — just say “Hey Tia”". `arrowRight` is where its arrow points (px from the right edge). */
export function TiaHeyTip({ onDismiss, arrowRight }: { onDismiss?: () => void; arrowRight?: number }) {
  return (
    <div className="tx-heytip" role="status" style={arrowRight !== undefined ? { ['--ax' as string]: `${arrowRight}px` } : undefined}>
      <span>I&apos;m listening — just say &quot;Hey Tia&quot;. Turn it off in the menu.</span>
      <button type="button" aria-label="Dismiss" data-tip="Dismiss" onClick={onDismiss}><TiaVi name="x" size={12} /></button>
    </div>
  );
}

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
