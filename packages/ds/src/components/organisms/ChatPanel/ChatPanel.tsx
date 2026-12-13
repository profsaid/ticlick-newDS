import { Fragment, useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { ChannelIcon } from '@/components/atoms/ChannelIcon';
import type { Channel } from '@/components/atoms/ChannelIcon';
import { Icon } from '@/components/atoms/Icon';
import { ChatComposer } from '@/components/molecules/ChatComposer';
import type { ChatComposerProps } from '@/components/molecules/ChatComposer';
import { ChatGlyph, FgIcon } from '@/components/molecules/ChatComposer/chatIcons';
import { ChatDay, ChatMessage } from '@/components/molecules/ChatMessage';
import type { ChatMessageProps } from '@/components/molecules/ChatMessage';

/** One message of the conversation. `day` is the divider label ("YESTERDAY", "TODAY", "22 NOV 2026"); a divider is drawn whenever it changes. */
export interface ChatPanelMessage extends Omit<ChatMessageProps, 'name'> {
  /** Day divider label. */
  day: string;
  /** Sender name under the bubble (incoming: the person; outgoing: the admin). */
  by: string;
}

/** The accounts a conversation can be switched to (`CH_ACC`). */
export const CHAT_ACCOUNTS: [Channel, string][] = [['WhatsApp', '+20 100 123 4567'], ['Facebook', '@levntura.eg'], ['Instagram', '@levntura.eg'], ['Email', 'info@levntura.eg']];
/** Snooze choices (`SNOOZE`). */
export const SNOOZE_CHOICES = ['30 minutes later', '1 hour later', '3 hours later', 'Tomorrow', 'This weekend', 'Next week'];
/** What the header says after each choice (`SNOOZE[i][1]`): "Snoozed for 1 hour". */
export const SNOOZE_LABELS: Record<string, string> = { '30 minutes later': 'for 30 minutes', '1 hour later': 'for 1 hour', '3 hours later': 'for 3 hours', Tomorrow: 'until tomorrow', 'This weekend': 'until this weekend', 'Next week': 'until next week' };
/** Message templates of the chat (`CH_TPL`), `{first}` = the person's first name. */
export const CHAT_TEMPLATES: [string, string][] = [
  ['Program details', 'Hi {first}, here are the program details and the payment plan. Reply to this message if you have any questions.'],
  ['Follow-up reminder', 'Hi {first}, just checking in — do you have any questions about the program?'],
  ['Interview invitation', 'Hi {first}, we would like to invite you to a screening interview this week. Which day and time work for you?'],
  ['Documents needed', 'Hi {first}, please send a copy of your passport and your university letter so we can continue your application.'],
];

export interface ChatPanelProps {
  /** Person the conversation is with. */
  name: string;
  /** Channel of the conversation (badge on the avatar). */
  channel?: Channel;
  /** Handle under the name (phone, @account or e-mail). */
  handle: string;
  /** The conversation, oldest first. */
  messages: ChatPanelMessage[];
  /** Starred. */
  starred?: boolean;
  /** Marked unread. */
  unread?: boolean;
  /** Snoozed: "Snoozed for 1 hour". Shows the timer button. */
  snoozed?: string;
  /** Closed: green bar and the green check button. */
  closed?: boolean;
  /** Another admin is already in this conversation (green bar). */
  otherAdmin?: string;
  /** Search bar open with this query; `index` of the current match, `count` of matches. */
  search?: { query: string; index?: number; count?: number };
  /** The person is typing (three dots). */
  typing?: boolean;
  /** A menu open at the start: conversation options, snooze, switch channel or templates. */
  menu?: 'options' | 'snooze' | 'channel' | 'templates';
  /** Props of the send box (`ChatComposer`). `account`, `channel` come from the panel. */
  composer?: Omit<ChatComposerProps, 'account' | 'channel'>;
  /** Draw in the page flow with this height and beside nothing (stories, docs). Otherwise the panel is fixed at the right edge, 540 px wide, left of the side profile. */
  inlineHeight?: number;
  /** Drawn at the right edge of the window instead of beside the side profile (`right:0`). */
  atEdge?: boolean;
  onClose?: () => void;
  onSearchToggle?: () => void;
  onUnreadToggle?: () => void;
  onStarToggle?: () => void;
  onOptions?: () => void;
  onUnsnooze?: () => void;
  onUnclose?: () => void;
  /** A template row of the Templates menu picked (its name). */
  onTemplatePick?: (name: string) => void;
  /** A row of the options menu picked: `close` / `unclose`. */
  onOptionPick?: (id: 'close' | 'unclose') => void;
  /** The Snooze row of the options menu pressed (opens the snooze menu). */
  onSnoozeOpen?: () => void;
  /** "Snooze until" header pressed (back to the options menu). */
  onSnoozeBack?: () => void;
  /** A snooze choice picked: its label (`SNOOZE_CHOICES`). */
  onSnoozePick?: (label: string) => void;
  /** A date picked in "Select date" (`YYYY-MM-DD`). */
  onSnoozeDate?: (iso: string) => void;
  /** An account of the Switch conversation menu picked. */
  onChannelPick?: (channel: Channel) => void;
  /** The search text changed. */
  onSearchQuery?: (q: string) => void;
  /** Next (+1) / previous (-1) match. */
  onSearchStep?: (dir: 1 | -1) => void;
}

const SvChev = ({ rot }: { rot: number }) => <span style={{ display: 'inline-flex', transform: `rotate(${rot}deg)` }}><FgIcon name="down" size={16} /></span>;

const Timer = ({ size = 24 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="13.5" r="8" fill="var(--c-secondary-1000)" /><path d="M9 2.5h4M11 9v4.5" stroke="var(--c-white)" strokeWidth="1.8" strokeLinecap="round" /><circle cx="18" cy="18" r="4.5" fill="var(--c-white)" /><path d="M16.6 16.3v3.4M19.4 16.3v3.4" stroke="var(--c-secondary-1000)" strokeWidth="1.6" strokeLinecap="round" /></svg>
);
const ClosedIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" fill="var(--c-green-500)" /><path d="M7.5 12.3l3 3 6-6.3" fill="none" stroke="var(--c-white)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const StarOn = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.73 3.51l1.76 3.52c.24.49.88.96 1.42 1.05l3.19.53c2.04.34 2.52 1.82 1.05 3.28l-2.48 2.48c-.42.42-.65 1.23-.52 1.81l.71 3.07c.56 2.43-.73 3.37-2.88 2.1l-2.99-1.77c-.54-.32-1.43-.32-1.98 0l-2.99 1.77c-2.14 1.27-3.44.32-2.88-2.1l.71-3.07c.13-.58-.1-1.39-.52-1.81l-2.48-2.48c-1.46-1.46-.99-2.94 1.05-3.28l3.19-.53c.53-.09 1.17-.56 1.41-1.05l1.76-3.52c.96-1.91 2.52-1.91 3.47 0z" fill="var(--c-secondary-1000)" stroke="var(--c-secondary-1000)" strokeWidth="1.5" strokeLinejoin="round" /></svg>
);
const Sv = ({ d, size = 20 }: { d: ReactNode; size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>;

/**
 * The chat panel (prototype `chatOpen` / `chatDraw`, Omni Channel chat): header with avatar and channel badge, name, handle, snooze / closed state and the
 * search / unread / star / options buttons; search bar; "already on this conversation" and "closed" bars; the day-separated conversation; the rating line; the send box.
 * Opens at the right edge, or beside the side profile (left of its 480 px).
 */
export function ChatPanel({
  name, channel = 'WhatsApp', handle, messages, starred, unread, snoozed, closed, otherAdmin, search, typing, menu, composer, inlineHeight, atEdge, onClose, onSearchToggle, onUnreadToggle, onStarToggle, onOptions, onUnsnooze, onUnclose, onTemplatePick, onOptionPick, onSnoozeOpen, onSnoozeBack, onSnoozePick, onSnoozeDate, onChannelPick, onSearchQuery, onSearchStep,
}: ChatPanelProps) {
  const ini = name.split(' ').map((x) => x[0]).slice(0, 2).join('');
  const first = name.split(' ')[0];
  const hasIn = messages.some((m) => m.who === 'in');
  /* search: matches per text message, the current one by `search.index` (prototype `hits`) */
  const q = search?.query.trim() ?? '';
  const per = messages.map((m) => (q && m.text ? (m.text.toLowerCase().split(q.toLowerCase()).length - 1) : 0));
  const total = per.reduce((a, b) => a + b, 0);
  const cur = total ? Math.min(search?.index ?? 0, total - 1) : -1;
  let acc = 0;
  const curOf = per.map((n) => { const s0 = acc; acc += n; return cur >= s0 && cur < acc ? cur - s0 : -1; });
  let last: string | null = null;
  const account = CHAT_ACCOUNTS.find((a) => a[0] === channel)?.[1] ?? '';
  const hmenu = menu === 'options' || menu === 'snooze';
  const pop = menu === 'options' ? (
    <div className="cp-pop" style={{ right: 44, top: 60, width: 232 }} role="menu">
      <button type="button" className="cp-mi" role="menuitem" onClick={onSnoozeOpen}><span style={{ display: 'inline-flex', transform: 'rotate(-90deg)' }}><FgIcon name="down" size={16} /></span><span className="flex-1">Snooze</span></button>
      <button type="button" className="cp-mi" role="menuitem" onClick={() => onOptionPick?.(closed ? 'unclose' : 'close')}>{closed ? 'Unclose conversation' : 'Close conversation'}</button>
      <button type="button" className="cp-mi" role="menuitem">Open in Omni Channel</button>
    </div>
  ) : menu === 'snooze' ? (
    <div className="cp-pop" style={{ right: 44, top: 60, width: 264 }} role="menu">
      <button type="button" className="cp-mi text-grey-600" role="menuitem" onClick={onSnoozeBack}><SvChev rot={90} />Snooze until</button>
      {SNOOZE_CHOICES.map((l) => <button key={l} type="button" className="cp-mi" role="menuitem" onClick={() => onSnoozePick?.(l)}>{l}</button>)}
      <label className="cp-mi border-t border-primary-200 !h-auto py-2 flex-col !items-start gap-1">
        <Sv d={<path d="M8 2v3M16 2v3M3.5 9.1h17M21 8.5V17c0 3-1.5 5-5 5H8c-3.5 0-5-2-5-5V8.5c0-3 1.5-5 5-5h8c3.5 0 5 2 5 5z" />} />
        <span>Select date</span><input type="date" className="w-full h-9 rounded-lg border border-primary-200 px-2 text-sm" aria-label="Snooze until date" onChange={(e) => { if (e.target.value) onSnoozeDate?.(e.target.value); }} />
      </label>
    </div>
  ) : menu === 'channel' ? (
    <div className="cp-pop" style={{ left: 120, bottom: 118, width: 248 }} role="menu">
      <div className="cp-mi text-grey-600 cursor-default">Switch conversation to</div>
      {CHAT_ACCOUNTS.map(([c, h]) => (
        <button key={c} type="button" className="cp-mi justify-between" role="menuitemradio" aria-checked={channel === c} onClick={() => onChannelPick?.(c)}>
          <span className="flex items-center gap-2"><ChannelIcon channel={c} size={20} />{h}</span>
          <span className={clsx('cp-ck2', channel === c && 'on')}>{channel === c ? ChatGlyph.check : null}</span>
        </button>
      ))}
    </div>
  ) : menu === 'templates' ? (
    <div className="cp-pop" style={{ left: 56, bottom: 118, width: 360 }} role="menu">
      <div className="cp-mi text-grey-600 cursor-default"><ChannelIcon channel={channel} size={16} />Templates · {channel}</div>
      {CHAT_TEMPLATES.map(([n, t]) => (
        <button key={n} type="button" className="cp-mi !h-auto py-2 !items-start flex-col gap-0.5" role="menuitem" onClick={() => onTemplatePick?.(n)}>
          <span className="font-medium text-grey-1000">{n}</span><span className="text-xs text-grey-600 text-left line-clamp-2">{t.replace(/\{first\}/g, first)}</span>
        </button>
      ))}
    </div>
  ) : null;
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => { body.current?.querySelector('.cp-hit.cur')?.scrollIntoView({ block: 'center' }); }, [cur, q]);
  /* a new message (or typing) scrolls the conversation to its end, like the prototype */
  useEffect(() => { const b = body.current; if (b && !q) b.scrollTop = b.scrollHeight; }, [messages.length, typing]); // eslint-disable-line react-hooks/exhaustive-deps
  const hb = (on: boolean) => clsx('cp-ib', on && 'on');
  return (
    <aside
      className="chat-p"
      role="dialog"
      aria-label={`Chat with ${name}`}
      style={inlineHeight ? { position: 'relative', height: inlineHeight, right: 'auto', top: 'auto', bottom: 'auto', maxWidth: 'none' } : atEdge ? { right: 0 } : undefined}
    >
      <div className="cp-h">
        <span className="cp-av">{ini}<span className="cp-badge"><ChannelIcon channel={channel} size={16} /></span></span>
        <div className="min-w-0 flex-1">
          <div className="cp-name truncate">{name}</div>
          <div className="flex items-center gap-1.5 min-w-0 overflow-hidden whitespace-nowrap">
            <span className="cp-handle">{handle}</span>
            {snoozed ? <><span className="text-grey-400">•</span><span className="text-sm text-secondary-1000 inline-flex items-center gap-1 whitespace-nowrap"><Timer size={14} />Snoozed {snoozed}</span></> : null}
          </div>
        </div>
        {closed ? <button type="button" className="cp-ib" aria-label="Unclose conversation" data-tip="Unclose" onClick={onUnclose}><ClosedIcon /></button> : null}
        {snoozed ? <button type="button" className="cp-ib" aria-label="Unsnooze" data-tip="Unsnooze" onClick={onUnsnooze}><Timer /></button> : null}
        <button type="button" className={hb(!!search)} aria-pressed={!!search} aria-label="Search in conversation" data-tip="Search in conversation" onClick={onSearchToggle}><FgIcon name="search" size={24} color={search ? 'var(--c-primary-1000)' : undefined} /></button>
        <button type="button" className={hb(!!unread)} aria-pressed={!!unread} aria-label={unread ? 'Mark as read' : 'Mark as unread'} data-tip={unread ? 'Mark as read' : 'Mark as unread'} onClick={onUnreadToggle}><FgIcon name="unread" size={24} color={unread ? 'var(--c-primary-1000)' : undefined} /></button>
        <button type="button" className="cp-ib" aria-pressed={!!starred} aria-label={starred ? 'Unstar' : 'Star'} data-tip={starred ? 'Unstar' : 'Star'} onClick={onStarToggle}>{starred ? <StarOn /> : <FgIcon name="star" size={24} />}</button>
        <button type="button" className={hb(hmenu)} aria-haspopup="menu" aria-expanded={hmenu} aria-label="Conversation options" data-tip="Conversation options" onClick={onOptions}><FgIcon name="more" size={24} /></button>
        <span className="w-px h-6 bg-primary-200 mx-1" />
        <button type="button" className="cp-ib" aria-label="Close chat panel" data-tip="Close panel" onClick={onClose}><Icon name="v:x" size={20} color="var(--c-grey-600)" /></button>
        {hmenu ? pop : null}
      </div>
      {search ? (
        <div className="cp-sbar">
          <FgIcon name="search" size={20} />
          <input value={search.query} autoFocus placeholder="Search in conversation" aria-label="Search in conversation" onChange={(e) => onSearchQuery?.(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onSearchStep?.(e.shiftKey ? -1 : 1); } if (e.key === 'Escape') { e.stopPropagation(); onSearchToggle?.(); } }} />
          <span className="text-xs text-grey-600 tnum">{q ? (total ? `${cur + 1} of ${total}` : 'No matches') : ''}</span>
          <button type="button" className="cp-ib" aria-label="Previous match" onClick={() => onSearchStep?.(-1)}><Sv d={<path d="M6 15l6-6 6 6" />} size={18} /></button>
          <button type="button" className="cp-ib" aria-label="Next match" onClick={() => onSearchStep?.(1)}><Sv d={<path d="M6 9l6 6 6-6" />} size={18} /></button>
          <button type="button" className="cp-ib" aria-label="Close search" onClick={onSearchToggle}>{ChatGlyph.x}</button>
        </div>
      ) : null}
      {otherAdmin ? <div className="cp-who"><span className="cp-dot" /><b>{otherAdmin}</b>&nbsp;is already on this conversation<span className="chat-dots" aria-hidden="true"><i /><i /><i /></span></div> : null}
      {closed ? <div className="cp-state bg-green-50 text-green-800">This conversation is closed. A new message reopens it.</div> : null}
      <div className="cp-c" ref={body}>
        {messages.length ? messages.map(({ day, by, ...m }, i) => {
          const sep = day !== last;
          last = day;
          return (
            <Fragment key={i}>
              {sep ? <ChatDay label={day} /> : null}
              <ChatMessage {...m} name={m.who === 'in' ? name : by} highlight={q || undefined} currentHit={curOf[i]} />
            </Fragment>
          );
        }) : (
          <div className="m-auto text-center px-8">
            <div className="w-14 h-14 rounded-full bg-primary-100 inline-flex items-center justify-center"><FgIcon name="cmt" size={24} color="var(--c-primary-1000)" /></div>
            <div className="text-base font-semibold text-grey-1000 mt-3">No messages with {first} yet</div>
            <div className="text-sm text-grey-600 mt-1">Start the conversation on {channel}. It will also show in Omni Channel.</div>
          </div>
        )}
        {typing ? (
          <div className="cp-msg"><div className="flex items-end gap-1"><span className="cp-av">{ini}</span><div className="cp-b cp-inc cp-typing" aria-label={`${first} is typing`}><i /><i /><i /></div></div></div>
        ) : null}
      </div>
      {hasIn ? <div className="cp-rate"><FgIcon name="emoji" size={20} color="var(--c-grey-600)" />AI is rating satisfaction</div> : null}
      <div className="relative">
        {!hmenu && pop ? pop : null}
        <ChatComposer {...composer} channel={channel} account={account} hasMessages={messages.length > 0} />
      </div>
    </aside>
  );
}
