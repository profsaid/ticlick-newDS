import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import type { Channel } from '@/components/atoms/ChannelIcon';
import { ChatGlyph, FgIcon, fsz, mmss } from '@/components/molecules/ChatComposer/chatIcons';

export type ChatWho = 'in' | 'out' | 'cm' | 'sum';
export type ChatStatus = 'sent' | 'delivered' | 'seen';

export interface ChatFile {
  name: string;
  /** Size in bytes. */
  size: number;
  /** Image URL: shows a thumbnail instead of the file glyph. */
  url?: string;
}

export interface ChatMessageProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** `in` = from the student (grey, left, with avatar) · `out` = sent by the team (purple, right) · `cm` = internal comment (grey, right, tag "Comment") · `sum` = conversation summary (grey, right, tag "Summary"). */
  who: ChatWho;
  /** Sender's name under the bubble. For `in` it is also the source of the avatar initials. */
  name: string;
  /** Time, e.g. `12:34 AM`. */
  at: string;
  /** Message text. */
  text?: string;
  /** Search in conversation: the query whose matches are marked in `text`. */
  highlight?: string;
  /** Index of the match in this message that is the current one (marked stronger); -1 or omitted = none. */
  currentHit?: number;
  /** Voice note of this many seconds instead of text. */
  voiceSeconds?: number;
  /** The voice note is playing (pause button, moving bars). */
  playing?: boolean;
  /** The play / pause button of the voice note. */
  onPlay?: () => void;
  /** Attachments (`out`, `cm`). */
  files?: ChatFile[];
  /** Sent from a template: green tag with the template name. */
  template?: string;
  /** Channel of the template (colours the tag). Default WhatsApp. */
  channel?: Channel;
  /** Written by the AI assistant: tag "AI Assistant". */
  ai?: boolean;
  /** Delivery status ticks under an `out` message. */
  status?: ChatStatus;
}

/** Day divider between messages (prototype `.cp-day`): "YESTERDAY", "TODAY" or a date. */
export function ChatDay({ label, className, ...rest }: { label: string } & HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx('cp-day', className)} {...rest}><i /><span>{label}</span><i /></div>;
}

const Voice = ({ dur, playing, onPlay }: { dur: number; playing?: boolean; onPlay?: () => void }) => (
  <div className="cp-voice">
    <button type="button" className="cp-play" aria-label={`${playing ? 'Pause' : 'Play'} voice note`} onClick={onPlay}>{playing ? ChatGlyph.pause : ChatGlyph.play}</button>
    <span className={clsx('cp-wave', playing && 'on')} style={{ ['--d' as string]: `${dur}s` }}>{Array.from({ length: 26 }, (_, i) => <i key={i} style={{ height: 6 + ((i * 7 + dur * 3) % 14) }} />)}</span>
    <span className="text-xs tnum">{mmss(dur)}</span>
  </div>
);

/** `text` with every match of `q` wrapped in a mark (prototype `hl`); the match numbered `cur` is the current one. */
export function marked(text: string, q: string, cur: number): ReactNode[] {
  const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
  const out: ReactNode[] = []; let last = 0, n = 0, m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (!m[0]) { re.lastIndex += 1; continue; }
    out.push(text.slice(last, m.index), <mark key={n} className={n === cur ? 'cp-hit cur' : 'cp-hit'} data-hit="">{m[0]}</mark>);
    last = m.index + m[0].length; n += 1;
  }
  out.push(text.slice(last));
  return out;
}

/** One message of the chat panel (prototype `chatDraw`, `.cp-b`): incoming, outgoing, comment or summary bubble with its tag, voice note, files, sender line and delivery ticks. */
export function ChatMessage({ who, name, at, text, highlight, currentHit, voiceSeconds, playing, onPlay, files, template, channel = 'WhatsApp', ai, status, className, ...rest }: ChatMessageProps) {
  const body: ReactNode = voiceSeconds ? <Voice dur={voiceSeconds} playing={playing} onPlay={onPlay} /> : text ? <div>{highlight ? marked(text, highlight, currentHit ?? -1) : text}</div> : null;
  if (who === 'in') {
    const ini = name.split(' ').map((x) => x[0]).slice(0, 2).join('');
    return (
      <div className={clsx('cp-msg', className)} {...rest}>
        <div className="flex items-end gap-1 max-w-[400px]"><span className="cp-av">{ini}</span><div className="cp-b cp-inc">{body}</div></div>
        <div className="cp-meta pl-[44px]"><span>{name}</span><span>|</span><span>{at}</span></div>
      </div>
    );
  }
  const tag = who === 'cm' ? <span className="cp-tag cp-tag-cm"><FgIcon name="cmt" size={20} />Comment</span>
    : who === 'sum' ? <span className="cp-tag cp-tag-sum"><FgIcon name="sum" size={20} />Summary</span>
    : ai ? <span className="cp-tag cp-tag-ai"><FgIcon name="magic" size={20} />AI Assistant</span>
    : template ? <span className={`cp-tag cp-tag-tpl ch-${channel}`}>{channel === 'Email' ? <FgIcon name="tpl" size={20} color="var(--c-primary-1000)" /> : <FgIcon name={channel} size={20} />}{template}</span>
    : null;
  return (
    <div className={clsx('cp-msg items-end', className)} {...rest}>
      <div className={clsx('cp-b', who === 'cm' || who === 'sum' ? 'cp-cm' : 'cp-out')}>
        {tag}
        {files?.map((f, i) => (
          <div key={i} className="cp-file">
            {f.url ? <img src={f.url} alt="" className="w-10 h-10 rounded-lg object-cover" /> : <span className="cp-fico">{ChatGlyph.file}</span>}
            <div className="min-w-0"><div className="text-sm font-medium truncate">{f.name}</div><div className="text-xs opacity-70">{fsz(f.size)}</div></div>
          </div>
        ))}
        {body}
      </div>
      <div className="cp-meta">
        <span>{name}</span><span>|</span><span>{at}</span>
        {who === 'out' && status ? (
          <span className="inline-flex" style={{ color: status === 'seen' ? 'var(--c-primary-1000)' : 'var(--c-grey-400)' }} role="img" aria-label={status === 'seen' ? 'Seen' : status === 'delivered' ? 'Delivered' : 'Sent'}>
            {status === 'sent' ? ChatGlyph.check : <FgIcon name="seen" size={16} />}
          </span>
        ) : null}
      </div>
    </div>
  );
}
