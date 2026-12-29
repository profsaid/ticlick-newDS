import { useRef, useState } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { CardClosed } from '@/components/molecules/CardClosed';
import { FileChip } from '@/components/molecules/FileChip';
import { HintBox } from '@/components/molecules/HintBox';
import { Modal } from '@/components/molecules/Modal';
import { PhoneLock } from '@/components/molecules/PhoneLock';
import { PUSH, REM_CHANNELS, REM_ICONS, remAttachable, remColors } from '@/utils/reminders';

/** One message of a stage action (prototype `it.rems[]` of an action rule). */
export interface ActionMessage {
  ch: string;
  on: number | boolean;
  /** One of the four ready messages (they can be switched off, not deleted). */
  ready?: number | boolean;
  /** Name of an added reminder. */
  name?: string;
  /** Email subject / push title. */
  sub: string;
  /** Message text with `{variables}`. */
  b: string;
  att: string;
  /** Days after the action; `0` = right away. */
  days: string;
  /** WhatsApp is checking the new text. */
  pend?: number;
  /** The last approved WhatsApp text. */
  okB?: string;
}

/** Sample values of the "Live Preview" (prototype `VAL`). */
export const ACTION_SAMPLE: Record<string, string> = { name: 'Omar', agency: 'Levntura', program: 'Engineering in Germany', university: 'University of Bonn', major: 'MSc Mechanical Engineering', intake: 'Feb 2027', new_intake: 'Oct 2027', date: '12 Jan 2027', time: '10:00 AM' };

const hasSub = (ch: string) => ch === 'Email' || ch === PUSH;
const up1 = (s: string) => s.replace(/^./, (c) => c.toUpperCase());
const short = (t: string) => t.replace('Start Application', 'Start App');
const oneLine = (t: string) => String(t).replace(/\s*\n+\s*/g, ' ');
const label = (r: ActionMessage) => (r.ready ? r.ch : r.name || r.ch);

function MessageRow({ m, onEdit, onToggle, onDelete }: { m: ActionMessage; onEdit?: () => void; onToggle?: () => void; onDelete?: () => void }) {
  const on = !!m.on;
  const c = remColors(m.ch);
  const d = +m.days || 0;
  const nm = m.ready ? m.ch : `${m.name || m.ch} · ${m.ch}`;
  return (
    <div className={clsx('min-h-11 rounded-xl border pl-3 pr-3 flex items-center gap-2 text-sm', !on && 'bg-grey-50 border-grey-200')} style={on ? { background: c[0], borderColor: c[1] } : undefined} data-act-rem data-ch={m.ch} data-on={on ? 1 : 0}>
      <span className={clsx('shrink-0', !on && 'text-grey-400')} style={on ? { color: c[2] } : undefined}><Icon name={REM_ICONS[m.ch]} size={18} /></span>
      <button type="button" className={clsx('flex-1 min-w-0 h-11 truncate text-left', on ? 'text-grey-900' : 'text-grey-500')} aria-label={`Edit ${nm} message`} onClick={onEdit}>
        <b className="font-medium">{nm}</b> <span className={on ? 'text-grey-600' : ''}>· {d ? `${d} day${d === 1 ? '' : 's'} after · ` : ''}{oneLine(m.b)}</span>
      </button>
      {m.pend && on ? <span className="pill !h-6 !px-2 !text-[11px] bg-yellow-100 text-yellow-800 shrink-0" data-tip="WhatsApp is checking the new text. Until then, students get the last approved text.">Pending approval</span> : null}
      <button type="button" className="iconbtn !w-9 !h-9 !border-0 shrink-0" aria-label="Edit message" data-tip="Edit" onClick={onEdit}><Icon name="v:edit" size={16} /></button>
      {m.ready ? null : <button type="button" className="iconbtn !w-9 !h-9 !border-0 shrink-0" aria-label="Delete reminder" data-tip="Delete" onClick={onDelete}><Icon name="v:trash" size={16} /></button>}
      <button type="button" className="toggle" role="switch" aria-checked={on} aria-label={`Send on ${m.ch}`} onClick={onToggle} />
    </div>
  );
}

export interface ActionRuleCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  'data-key'?: string;
  /** Rule name, e.g. "Lead Review". */
  name: string;
  /** The action's outcome, e.g. "Approve & Start Application". */
  outcome: string;
  /** "you approve the lead": completes "Sent to the student when …". */
  when?: string;
  desc?: string;
  messages: ActionMessage[];
  selected?: boolean;
  onSelect?: () => void;
  onName?: (v: string) => void;
  onDescribe?: (anchor: HTMLElement) => void;
  /** The "Action" dropdown. */
  onActionClick?: (anchor: HTMLElement) => void;
  /** The eye: the popup the admin gets in the Tracker for this action. */
  onPreviewPopup?: () => void;
  onPreviewMessages?: () => void;
  onAddReminder?: () => void;
  onEditMessage?: (j: number) => void;
  onToggleMessage?: (j: number) => void;
  onDeleteMessage?: (j: number) => void;
}

/** A ready stage action of a Study Abroad program (prototype `saActCard`): closed — name and outcome; open — name, outcome and its messages. */
export function ActionRuleCard({ name, outcome, when = 'this happens', desc, messages, selected, onSelect, onName, onDescribe, onActionClick, onPreviewPopup, onPreviewMessages, onAddReminder, onEditMessage, onToggleMessage, onDeleteMessage, ...rest }: ActionRuleCardProps) {
  const n = messages.filter((m) => m.on).length;
  const tip = short(outcome) === outcome ? undefined : outcome;
  const line = n ? `Sent to the student when ${when}.` : `No messages are sent when ${when}.`;
  const eye = (cls: string) => (
    <button type="button" className={`iconbtn ${cls} shrink-0`} aria-label={`Preview the popup for ${outcome}`} data-tip="Preview the popup" onClick={(e) => { e.stopPropagation(); onPreviewPopup?.(); }}><Icon name="v:eye" size={18} /></button>
  );
  if (!selected) {
    return (
      <CardClosed
        {...rest} data-actrule="" onOpen={onSelect} aria={`Edit rule ${name || 'Untitled rule'}, ${outcome}`} name={name} placeholder="Untitled rule" subs={[desc]}
        typeLabel={short(outcome)} typeTip={tip} typeIcon={<Icon name="vx:flash" size={18} />} extra={eye('!w-9 !h-9')}
        below={<div className="text-sm text-grey-800 mt-4" data-rule-line>{line}{messages.length ? <span className="text-grey-500"> · {messages.length} reminder{messages.length === 1 ? '' : 's'} · {n} on</span> : null}</div>}
      />
    );
  }
  return (
    <div {...rest} className="wcard qsel p-4 mb-3" data-actrule draggable>
      <div className="flex justify-center -mt-1 mb-3 cursor-grab"><Icon name="v:drag" size={16} color="var(--c-primary-300)" /></div>
      <div className="flex gap-3 items-start" data-acthead>
        <div className="fl flex-1 min-w-0">
          <label>Rule Name</label>
          <div className="fl-box flex items-center gap-2 !px-3">
            <input className="flex-1 min-w-0 bg-transparent outline-none text-sm !h-auto" value={name} placeholder="e.g. Lead Review" aria-label="Rule name" onChange={(e) => onName?.(e.target.value)} />
            <button
              type="button" className={clsx('w-8 h-8 rounded-full inline-flex items-center justify-center shrink-0', desc ? 'bg-primary-100 text-primary-1000' : 'bg-grey-100 text-grey-700 hover:bg-primary-100')}
              data-describe aria-haspopup="dialog" aria-label={desc ? 'Edit rule description' : 'Add rule description'} data-tip={desc ? 'Edit description' : 'Add description'} onClick={(e) => onDescribe?.(e.currentTarget)}
            ><Icon name="vx:message-text" size={18} /></button>
          </div>
          {desc ? <button type="button" className="block w-full text-left text-xs text-grey-600 mt-1.5 truncate hover:text-primary-1000" aria-label="Edit rule description" onClick={(e) => onDescribe?.(e.currentTarget)}>{desc}</button> : null}
        </div>
        <div className="fl shrink-0">
          <label>Action</label>
          <button type="button" className="fl-box !w-auto flex items-center gap-2 text-sm hover:bg-primary-50" aria-haspopup="menu" aria-expanded="false" aria-label={`Action: ${outcome}`} data-tip={tip} onClick={(e) => onActionClick?.(e.currentTarget)}>
            <Icon name="vx:flash" size={18} color="var(--c-primary-1000)" /><span className="whitespace-nowrap mr-1">{short(outcome)}</span>
            <svg width="8" height="5" viewBox="0 0 8 5" fill="var(--c-grey-1000)" aria-hidden="true"><path d="M0 0h8L4 5Z" /></svg>
          </button>
        </div>
        {eye('!w-12 !h-12 !rounded-xl')}
      </div>
      <div className="text-sm text-grey-800 mt-4" data-rule-line>{line}</div>
      <div className="flex flex-col gap-2 mt-4" data-rems>
        {messages.map((m, j) => <MessageRow key={j} m={m} onEdit={() => onEditMessage?.(j)} onToggle={() => onToggleMessage?.(j)} onDelete={() => onDeleteMessage?.(j)} />)}
      </div>
      <div className="h-px bg-primary-200 mt-4 mb-3" />
      <div className="flex items-center justify-between gap-2 flex-wrap text-sm text-grey-700">
        <span aria-hidden="true" />
        <div className="flex items-center">
          <button type="button" className="inline-flex items-center gap-2 h-8 px-1 rounded hover:text-primary-1000 transition" onClick={onPreviewMessages}><Icon name="vx:mobile" size={18} />Preview messages</button>
          <span className="w-px h-5 bg-primary-200 mx-3" />
          <button type="button" className="inline-flex items-center gap-2 h-8 px-1 rounded hover:text-primary-1000 transition" onClick={onAddReminder}><Icon name="v:remF" size={18} />Add Reminder</button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- phone */

const filled = (t: string, live: boolean): ReactNode => t.split('\n').map((ln, i) => (
  <span key={i}>
    {i ? <br /> : null}
    {ln.split(/(\{\w+\})/).map((part, j) => {
      const k = /^\{(\w+)\}$/.exec(part)?.[1];
      if (!k) return part;
      return live && ACTION_SAMPLE[k] ? ACTION_SAMPLE[k] : <span key={j} className="text-primary-1000 font-medium">{part}</span>;
    })}
  </span>
));
const empty = <span className="text-grey-500">Write a message to see it here.</span>;

function MessagePhone({ m, live }: { m: ActionMessage; live: boolean }) {
  const body = m.b.trim() ? filled(m.b, live) : empty;
  if (m.ch === PUSH) return <PhoneLock app={ACTION_SAMPLE.agency} title={m.sub.trim() ? filled(m.sub, live) : 'Title'}>{body}</PhoneLock>;
  const att = m.att && remAttachable(m.ch) ? <div className="flex items-center gap-2 rounded-lg bg-white/70 border border-primary-100 px-2 py-1.5 mb-1.5 text-[11px] text-grey-800"><Icon name="v:file" size={14} /><span className="truncate">{m.att}</span></div> : null;
  const c = remColors(m.ch);
  return (
    <div className="mx-auto w-[240px] h-[440px] rounded-[32px] border-[6px] border-grey-1000 bg-grey-50 overflow-hidden flex flex-col" data-phone>
      <div className="h-11 shrink-0 bg-white border-b border-primary-100 flex items-center gap-2 px-3">
        <span className="w-7 h-7 rounded-full inline-flex items-center justify-center" style={{ background: c[0], color: c[2] }}><Icon name={REM_ICONS[m.ch]} size={14} /></span>
        <span className="text-[12px] font-semibold text-grey-1000">{ACTION_SAMPLE.agency}</span>
        <span className="text-[10px] text-grey-500 ml-auto">{m.ch}</span>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        {m.ch === 'Email' ? (
          <div className="bg-white rounded-xl p-3 text-[12px] leading-relaxed text-grey-900 shadow-sm break-words">
            <div className="text-[11px] text-grey-600">From {ACTION_SAMPLE.agency}</div>
            <div className="font-semibold mt-0.5 mb-2">{m.sub.trim() ? filled(m.sub, live) : 'Subject'}</div>
            {att}{body}
          </div>
        ) : (
          <div className={clsx('max-w-[92%] rounded-2xl rounded-tl-sm p-2.5 text-[12px] leading-relaxed text-grey-900 shadow-sm break-words', m.ch === 'WhatsApp' ? 'bg-[#E7F8EE]' : 'bg-white')}>
            {att}{body}<div className="text-[10px] text-grey-500 text-right mt-1">10:00 AM</div>
          </div>
        )}
      </div>
    </div>
  );
}

const Seg = ({ label: l, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string, i: number) => void }) => (
  <div className="inline-flex p-1 rounded-xl bg-primary-50 gap-1" role="radiogroup" aria-label={l}>
    {options.map((o, i) => (
      <button key={`${o}-${i}`} type="button" role="radio" aria-checked={value === o} className={clsx('h-9 px-3 rounded-lg text-sm font-medium inline-flex items-center gap-1.5', value === o ? 'bg-white text-primary-1000 shadow-sm' : 'text-grey-700 hover:text-primary-1000')} onClick={() => onChange(o, i)}>{o}</button>
    ))}
  </div>
);

/* ---------------------------------------------------------------- edit / add a message */

export interface ActionMessageDialogProps {
  rule: { name: string; outcome: string };
  /** `{variables}` the message may use. */
  variables: string[];
  /** The message being edited; omit to add a reminder. */
  value?: ActionMessage;
  onSave: (m: ActionMessage) => void;
  onClose: () => void;
  onFileTooLarge?: () => void;
}

type Field = 'name' | 'sub' | 'b';

/** "Create New Reminder" / "Edit WhatsApp message" of a stage action (prototype `dlg`), with a phone preview. */
export function ActionMessageDialog({ rule, variables, value, onSave, onClose, onFileTooLarge }: ActionMessageDialogProps) {
  const add = !value;
  const [st, setSt] = useState<ActionMessage>(() => (value ? { ...value } : { ch: 'WhatsApp', on: 1, name: '', sub: '', b: '', att: '', days: '0' }));
  const [view, setView] = useState('Message');
  const [tried, setTried] = useState(false);
  const last = useRef<'sub' | 'b'>('b');
  const form = useRef<HTMLDivElement>(null);
  const named = add || !value!.ready;
  const set = (p: Partial<ActionMessage>) => setSt((s) => ({ ...s, ...p }));
  const bad = (t: string) => [...String(t).matchAll(/\{([^{}]*)\}/g)].map((m) => m[1]).find((v) => !variables.includes(v));
  const errors = () => {
    const e: Partial<Record<Field, string>> = {};
    if (named && !String(st.name || '').trim()) e.name = 'Enter a name';
    if (hasSub(st.ch)) {
      if (!st.sub.trim()) e.sub = st.ch === 'Email' ? 'Write a subject' : 'Write a title';
      else if (bad(st.sub) !== undefined) e.sub = `{${bad(st.sub)}} can’t be used in this message`;
    }
    if (!st.b.trim()) e.b = 'Write a message, or switch it off instead';
    else if (bad(st.b) !== undefined) e.b = `{${bad(st.b)}} can’t be used in this message`;
    return e;
  };
  const err = tried ? errors() : {};
  const input = (k: Field) => form.current?.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[data-af="${k}"]`);
  const save = () => {
    setTried(true);
    const k = Object.keys(errors())[0] as Field | undefined;
    if (k) { input(k)?.focus(); return; }
    const n: ActionMessage = { ...st, days: String(+st.days || 0), att: remAttachable(st.ch) ? st.att : '' };
    if (n.ch === 'WhatsApp') {
      if (add) n.pend = 1;
      else if (n.b !== value!.b) {
        n.okB = value!.okB || (value!.pend ? '' : value!.b);
        n.pend = n.okB !== n.b ? 1 : 0;
        if (!n.pend) delete n.okB;
      }
    }
    onSave(n);
  };
  const insert = (v: string) => {
    const k = input(last.current) ? last.current : 'b';
    const f = input(k)!;
    const a = f.selectionStart ?? f.value.length, z = f.selectionEnd ?? a;
    const t = `{${v}}`;
    set({ [k]: f.value.slice(0, a) + t + f.value.slice(z) });
    requestAnimationFrame(() => { f.focus(); f.setSelectionRange(a + t.length, a + t.length); });
  };
  const Err = ({ k }: { k: Field }) => (err[k] ? <span className="block mt-1 text-xs font-normal text-red-600" data-ae={k} role="alert">{err[k]}</span> : null);
  const d = +st.days || 0;
  return (
    <Modal title={add ? 'Create New Reminder' : `Edit ${value!.ready ? (value!.ch === PUSH ? value!.ch : `${value!.ch} message`) : 'reminder'}`} width={860} block autoFocus={false} onClose={onClose}
      actions={[{ label: add ? 'Add reminder' : 'Save message', variant: 'primary', onClick: save, saves: true }]}>
      <p className="-mt-2 mb-4 text-sm text-grey-600">{rule.name || 'Untitled rule'} · {rule.outcome}</p>
      <div className="flex gap-6">
        <div className="flex-1 min-w-0" ref={form}>
          <div className="flex flex-col gap-4">
            {named ? (
              <label className="block text-sm font-medium text-grey-1000">Reminder name <span className="text-red-600">*</span>
                <input className={clsx('inp mt-1.5', err.name && '!border-red-500')} maxLength={60} autoFocus data-af="name" value={st.name ?? ''} placeholder="e.g. Start your application" aria-invalid={!!err.name} onChange={(e) => set({ name: e.target.value })} />
                <Err k="name" />
              </label>
            ) : null}
            {add ? (
              <div>
                <div className="text-sm font-medium text-grey-1000 mb-1.5">Channel</div>
                <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Channel">
                  {REM_CHANNELS.map((c) => (
                    <button key={c} type="button" role="radio" aria-checked={st.ch === c} className={clsx('h-11 rounded-xl border text-sm font-medium inline-flex items-center justify-center gap-2', st.ch === c ? 'border-primary-1000 bg-primary-50 text-primary-1000' : 'border-primary-200 text-grey-900 hover:bg-primary-50')} onClick={() => { last.current = 'b'; set({ ch: c, ...(remAttachable(c) ? null : { att: '' }) }); }}>
                      <Icon name={REM_ICONS[c]} size={18} />{c}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
            {hasSub(st.ch) ? (
              <label className="block text-sm font-medium text-grey-1000">{st.ch === 'Email' ? 'Subject' : 'Title'} <span className="text-red-600">*</span>
                <input className={clsx('inp mt-1.5', err.sub && '!border-red-500')} maxLength={120} autoFocus={!named} data-af="sub" value={st.sub} aria-invalid={!!err.sub} onFocus={() => { last.current = 'sub'; }} onChange={(e) => set({ sub: e.target.value })} />
                <Err k="sub" />
              </label>
            ) : null}
            <div>
              <label className="block text-sm font-medium text-grey-1000">Message <span className="text-red-600">*</span>
                <textarea className={clsx('inp mt-1.5 font-normal', err.b && '!border-red-500')} rows={st.ch === 'Email' ? 9 : 6} style={{ height: 'auto' }} autoFocus={!named && !hasSub(st.ch)} data-af="b" value={st.b} aria-invalid={!!err.b} onFocus={() => { last.current = 'b'; }} onChange={(e) => set({ b: e.target.value })} />
                <Err k="b" />
              </label>
              <div className="text-xs text-grey-600 mt-2 mb-1.5">Add the student’s details</div>
              <div className="flex flex-wrap gap-1.5">
                {variables.map((v) => <button key={v} type="button" className="h-7 px-2.5 rounded-full border border-primary-200 bg-white text-xs text-primary-1000 hover:bg-primary-50" onMouseDown={(e) => e.preventDefault()} onClick={() => insert(v)}>{up1(v.replace('_', ' '))}</button>)}
              </div>
            </div>
            {st.ch === 'WhatsApp' ? <HintBox>{`WhatsApp checks every new or changed text before it can be sent.${add ? '' : ' Until it’s approved, students get the last approved text.'}`}</HintBox> : null}
            {st.ch === PUSH ? <HintBox>Reaches students who have the app and allow notifications. Keep it short: phones cut long text.</HintBox> : null}
            {remAttachable(st.ch) ? (
              <div>
                <div className="text-sm font-medium text-grey-1000 mb-1.5">Attachments <span className="font-normal text-grey-600">(optional)</span></div>
                <FileChip name={st.att} label="Upload attachment" onFile={(f) => { if (f.size > 10485760) { onFileTooLarge?.(); return; } set({ att: f.name }); }} onRemove={() => set({ att: '' })} />
              </div>
            ) : null}
            <div>
              <div className="text-sm font-medium text-grey-1000 mb-1.5">Send</div>
              <div className="flex items-center gap-2">
                <input className="inp text-center shrink-0" style={{ width: 72 }} inputMode="numeric" maxLength={3} value={st.days} aria-label="Days" onChange={(e) => set({ days: e.target.value.replace(/\D/g, '') })} />
                <span className="text-sm text-grey-800">days after “{rule.outcome}”</span>
              </div>
              <div className="text-xs text-grey-600 mt-1.5">{d ? `Sent ${d} day${d === 1 ? '' : 's'} after the action.` : 'Sent right after the action.'}</div>
            </div>
          </div>
        </div>
        <div className="w-[264px] shrink-0 rounded-2xl bg-primary-50 p-3 self-start">
          <div className="flex justify-center mb-3"><Seg label="Preview" options={['Message', 'Live Preview']} value={view} onChange={setView} /></div>
          <MessagePhone m={st} live={view !== 'Message'} />
        </div>
      </div>
    </Modal>
  );
}

/* ---------------------------------------------------------------- preview of the messages that are on */

export interface ActionPreviewDialogProps {
  rule: { name: string; outcome: string };
  messages: ActionMessage[];
  onClose: () => void;
}

/** "Message preview" (prototype `actPrev`): the messages that are on, one channel at a time. */
export function ActionPreviewDialog({ rule, messages, onClose }: ActionPreviewDialogProps) {
  const L = messages.filter((m) => m.on);
  const [i, setI] = useState(0);
  const names = L.map(label);
  return (
    <Modal title="Message preview" block focusIndex={0} onClose={onClose} actions={[{ label: 'Close', onClick: onClose }]}>
      <p className="-mt-2 mb-4 text-sm text-grey-600">{rule.name || 'Untitled rule'} · {rule.outcome}</p>
      {L.length ? (
        <>
          <div className="flex justify-center flex-wrap mb-4"><Seg label="Message" options={names} value={names[i]} onChange={(_v, k) => setI(k)} /></div>
          <MessagePhone m={L[i] ?? L[0]} live />
        </>
      ) : (
        <div className="py-10 text-center"><div className="font-semibold text-grey-1000">No messages are on</div><div className="text-sm text-grey-600 mt-1">Switch on a message to preview it.</div></div>
      )}
    </Modal>
  );
}
