import { useLayoutEffect, useRef } from 'react';
import type { HTMLAttributes, TextareaHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { ChannelIcon } from '@/components/atoms/ChannelIcon';
import type { Channel } from '@/components/atoms/ChannelIcon';
import { ChatGlyph, FgIcon, fsz, mmss } from './chatIcons';
import type { ChatFile } from '@/components/molecules/ChatMessage';

export type ChatAssistState = 'idle' | 'busy' | 'done';

export interface ChatComposerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Channel the message goes out on (icon on the switch button and the placeholder). */
  channel?: Channel;
  /** Account the message is sent from (placeholder "from …"). */
  account: string;
  /** Typed text. */
  draft?: string;
  /** "As Comment" is on: an internal comment, orange box. */
  comment?: boolean;
  /** AI reply is on: the box says Tia replies automatically. */
  ai?: boolean;
  /** AI Assistant draft state: `busy` = "AI Assisting..", `done` = feedback badge above the box. */
  aiState?: ChatAssistState;
  /** Feedback on the AI draft. */
  aiFeedback?: 'like' | 'dislike';
  /** Conversation summary state. */
  summaryState?: ChatAssistState;
  /** Feedback on the summary. */
  summaryFeedback?: 'like' | 'dislike';
  /** Template chosen: green badge with its name above the box. */
  template?: string;
  /** Files waiting to be sent. */
  files?: ChatFile[];
  /** Recording a voice note: elapsed seconds. */
  recordingSeconds?: number;
  /** The WhatsApp 24-hour window has closed: only a template can be sent. */
  expired?: boolean;
  /** The conversation has messages (enables "Summarize Conversation"). Default true. */
  hasMessages?: boolean;
  onDraft?: (v: string) => void;
  onSend?: () => void;
  onComment?: (v: boolean) => void;
  onAiToggle?: () => void;
  onAiAssist?: () => void;
  onSummarize?: () => void;
  onAttach?: () => void;
  onTemplates?: () => void;
  onMic?: () => void;
  onChannel?: () => void;
  /** Files chosen in the file picker (after Attach). */
  onFiles?: (files: File[]) => void;
  /** The x of a waiting file (its index). */
  onRemoveFile?: (index: number) => void;
  /** Good / Not good on the AI draft or the summary. */
  onFeedback?: (kind: 'ai' | 'sum', value: 'like' | 'dislike') => void;
  /** Regenerate the AI draft or the summary. */
  onRegenerate?: (kind: 'ai' | 'sum') => void;
  /** Dismiss the AI draft or the summary (clears the box). */
  onDismiss?: (kind: 'ai' | 'sum') => void;
  /** The x of the template badge. */
  onRemoveTemplate?: () => void;
  /** Cancel while recording a voice note. */
  onRecCancel?: () => void;
}

/** Textarea that grows with its text up to 128 px (the prototype's `fit()`). */
function GrowTextarea({ value, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const t = ref.current;
    if (!t) return;
    t.style.height = 'auto';
    t.style.height = `${Math.min(128, t.scrollHeight)}px`;
  }, [value]);
  return <textarea ref={ref} rows={1} value={value} {...rest} />;
}

const Badge = ({ kind, fb, onFeedback, onRegenerate, onDismiss }: { kind: 'ai' | 'sum'; fb?: 'like' | 'dislike'; onFeedback?: (k: 'ai' | 'sum', v: 'like' | 'dislike') => void; onRegenerate?: (k: 'ai' | 'sum') => void; onDismiss?: (k: 'ai' | 'sum') => void }) => {
  const ai = kind === 'ai';
  return (
    <div className={clsx('cp-bdg', ai ? 'ai' : 'sum')}>
      <FgIcon name={ai ? 'magic' : 'sum'} size={20} /><span>{ai ? 'AI Assistant' : 'Summary'}</span>
      <button type="button" className={clsx('cp-fb', fb === 'like' && 'on-l')} aria-pressed={fb === 'like'} aria-label="Good" data-tip="Good" onClick={() => onFeedback?.(kind, 'like')}>{ChatGlyph.like}</button>
      <button type="button" className={clsx('cp-fb', fb === 'dislike' && 'on-d')} aria-pressed={fb === 'dislike'} aria-label="Not good" data-tip="Not good" onClick={() => onFeedback?.(kind, 'dislike')}>{ChatGlyph.dislike}</button>
      <button type="button" className="cp-fb" aria-label="Regenerate" data-tip="Regenerate" onClick={() => onRegenerate?.(kind)}>{ChatGlyph.regen}</button>
      <button type="button" className="cp-fb" aria-label="Dismiss" data-tip="Dismiss" onClick={() => onDismiss?.(kind)}>{ChatGlyph.x}</button>
    </div>
  );
};

/** Send box of the chat panel (prototype `chatDraw` composer, `.cp-send`): As Comment, AI Assistant, the message box with attach / templates / voice / channel / AI reply / send, and Summarize Conversation. */
export function ChatComposer({
  channel = 'WhatsApp', account, draft = '', comment, ai, aiState = 'idle', aiFeedback, summaryState = 'idle', summaryFeedback, template, files = [], recordingSeconds, expired, hasMessages = true,
  onDraft, onSend, onComment, onAiToggle, onAiAssist, onSummarize, onAttach, onTemplates, onMic, onChannel, onFiles, onRemoveFile, onFeedback, onRegenerate, onDismiss, onRemoveTemplate, onRecCancel, className, ...rest
}: ChatComposerProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const rec = recordingSeconds !== undefined;
  const busy = aiState === 'busy' || summaryState === 'busy';
  const ta = { value: draft, onChange: (e: { target: { value: string } }) => onDraft?.(e.target.value) };
  let field;
  if (expired) {
    field = (
      <div className="cp-field cp-exp">
        <span className="flex items-center gap-2 text-[15px] text-grey-900"><FgIcon name="WhatsApp" size={22} color="var(--c-grey-800)" />No message in past 24hrs<span className="inline-flex" data-tip="WhatsApp only allows template messages 24 hours after the student’s last message"><FgIcon name="info" size={16} /></span></span>
        <button type="button" className="cp-selt" onClick={onTemplates}><FgIcon name="tpl" size={22} color="var(--c-white)" />Select template<FgIcon name="send" size={22} color="var(--c-white)" /></button>
      </div>
    );
  } else if (comment) {
    field = (
      <div className="cp-field cm">
        <span className="inline-flex shrink-0"><FgIcon name="cmt" size={24} color="var(--c-grey-800)" /></span>
        <GrowTextarea className="cp-in" placeholder="Write Your Comment" aria-label="Comment" {...ta} />
        <button type="button" className="cp-send-b" aria-label="Add comment" disabled={!draft.trim()} onClick={onSend}><FgIcon name="send" size={24} /></button>
      </div>
    );
  } else {
    const top = aiState === 'done' ? <Badge kind="ai" fb={aiFeedback} onFeedback={onFeedback} onRegenerate={onRegenerate} onDismiss={onDismiss} />
      : summaryState === 'done' ? <Badge kind="sum" fb={summaryFeedback} onFeedback={onFeedback} onRegenerate={onRegenerate} onDismiss={onDismiss} />
      : template ? (
        <div className={`cp-bdg tpl ch-${channel}`}><FgIcon name={channel === 'WhatsApp' ? 'WhatsApp' : channel === 'Email' ? 'tpl' : channel} size={20} /><span>{template}</span><button type="button" className="cp-fb" aria-label="Remove template" onClick={onRemoveTemplate}>{ChatGlyph.x}</button></div>
      ) : null;
    const att = files.length ? (
      <div className="flex flex-wrap gap-2 w-full">
        {files.map((f, i) => (
          <div key={i} className="cp-file cp-file-d">
            {f.url ? <img src={f.url} alt="" className="w-9 h-9 rounded-md object-cover" /> : <span className="cp-fico">{ChatGlyph.file}</span>}
            <div className="min-w-0"><div className="text-xs font-medium text-grey-1000 truncate max-w-[140px]">{f.name}</div><div className="text-[11px] text-grey-600">{fsz(f.size)}</div></div>
            <button type="button" className="cp-fb" aria-label={`Remove ${f.name}`} onClick={() => onRemoveFile?.(i)}>{ChatGlyph.x}</button>
          </div>
        ))}
      </div>
    ) : null;
    const big = top || att;
    const canSend = !!(draft.trim() || files.length || rec || template) && !ai && !busy;
    field = (
      <div className={clsx('cp-field', summaryState === 'done' && 'sum', big && 'big')}>
        {big ? <div className="w-full flex flex-col gap-2">{top}{att}</div> : null}
        <div className="flex items-end gap-2 w-full">
          <div className={clsx('flex items-end gap-2 min-w-0', !rec && 'flex-1')}>
            <button type="button" className="cp-ib" aria-label="Attach a file" data-tip="Attach a file" onClick={() => { fileRef.current?.click(); onAttach?.(); }}><FgIcon name="attach" size={24} /></button>
            <input ref={fileRef} type="file" multiple className="hidden" aria-label="Choose files" onChange={(e) => { const fl = Array.from(e.target.files ?? []); if (fl.length) onFiles?.(fl); e.target.value = ''; }} />
            <button type="button" className={clsx('cp-ib', template && 'on')} aria-haspopup="menu" aria-expanded="false" aria-label="Templates" data-tip="Templates" onClick={onTemplates}>{template ? <FgIcon name="tpl" size={24} color="var(--c-primary-1000)" /> : <FgIcon name="tpl" size={24} />}</button>
            <button type="button" className={clsx('cp-ib', rec && 'rec')} aria-label={rec ? 'Stop and keep the voice note' : 'Record a voice note'} data-tip={rec ? 'Stop' : 'Record a voice note'} onClick={onMic}><FgIcon name="mic" size={24} color={rec ? 'var(--c-red-600)' : undefined} /></button>
            {rec ? null : (
              <>
                <button type="button" className="cp-chs" aria-haspopup="menu" aria-expanded="false" aria-label={`Switch conversation, now ${channel}`} data-tip="Switch conversation to" onClick={onChannel}><ChannelIcon channel={channel} size={24} /><FgIcon name="down" size={16} /></button>
                {ai
                  ? <div className="cp-aiwait" aria-live="polite"><span>Tia is replying automatically</span>{Array.from({ length: 6 }, (_, i) => <i key={i}>✦</i>)}</div>
                  : <GrowTextarea className="cp-in" placeholder={`from ${account}`} aria-label="Message" disabled={busy} {...ta} />}
              </>
            )}
          </div>
          {rec ? (
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <span className="cp-recdot" /><span className="text-sm font-medium text-red-600 tnum">{mmss(recordingSeconds!)}</span>
              <span className="cp-wave on rec">{Array.from({ length: 22 }, (_, i) => <i key={i} style={{ height: 5 + ((i * 5) % 13) }} />)}</span>
              <button type="button" className="text-sm font-medium text-grey-600 hover:text-red-600" onClick={onRecCancel}>Cancel</button>
            </div>
          ) : null}
          <div className="flex items-end gap-2 shrink-0 ml-auto">
            <button type="button" className="cp-tog" role="switch" aria-checked={!!ai} onClick={onAiToggle}>AI reply<span className={clsx('cp-sw', ai && 'on')}><i /></span></button>
            <button type="button" className="cp-send-b" aria-label="Send" disabled={!canSend} onClick={onSend}><FgIcon name="send" size={24} /></button>
          </div>
        </div>
      </div>
    );
  }
  const aiL = aiState === 'busy' ? <span className="cp-ai cp-busy"><FgIcon name="magic" size={20} />AI Assisting..</span>
    : aiState === 'done' ? <span className="cp-ai" style={{ color: 'var(--c-grey-600)' }}><FgIcon name="magic" size={20} color="var(--c-grey-600)" />AI Assistant {ChatGlyph.check}</span>
    : <button type="button" className="cp-ai" disabled={!!comment} onClick={onAiAssist}><FgIcon name="magic" size={20} />AI Assistant</button>;
  const sumL = summaryState === 'busy' ? <span className="cp-sum cp-busy"><FgIcon name="sum" size={20} />Summarizing..</span>
    : summaryState === 'done' ? <span className="cp-sum" style={{ color: 'var(--c-grey-600)' }}><FgIcon name="sum" size={20} color="var(--c-grey-600)" />Summarized {ChatGlyph.check}</span>
    : <button type="button" className="cp-sum" disabled={!hasMessages} onClick={onSummarize}><FgIcon name="sum" size={20} />Summarize Conversation</button>;
  return (
    <div className={clsx('cp-send', className)} {...rest}>
      <div className={clsx('cp-sbox', comment && 'cm')}>
        <div className="cp-srow">
          <label className="cp-asc"><input type="checkbox" className="cp-ck" checked={!!comment} onChange={(e) => onComment?.(e.target.checked)} />As Comment<span className="inline-flex" data-tip="Write a comment between messages. The student won’t see these comments"><FgIcon name="info" size={16} /></span></label>
          {aiL}
        </div>
        {field}
      </div>
      <div className="flex justify-center">{sumL}</div>
    </div>
  );
}
