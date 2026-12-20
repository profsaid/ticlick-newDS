import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Switch } from '@/components/atoms/Switch';
import { HintBox } from '@/components/molecules/HintBox';

/** The 7 rule types of the live system (prototype `RULE_T`, 20 Dec): `[name, vuesax icon, the line shown under the name]`. */
export const RULE_TYPES: ReadonlyArray<readonly [string, string, string]> = [
  ['True/False', 'tick-square', 'The rule is met when the selected option is chosen.'],
  ['Date', 'calendar', 'The rule is met once the date is entered.'],
  ['Meeting', 'video', 'The rule is met once the meeting is scheduled.'],
  ['Program question', 'message-question', 'The rule is met when the student gives this answer.'],
  ['Document type', 'document-upload', 'The rule is met when this document is approved.'],
  ['Application submission', 'task-square', 'The rule is met once the application is submitted.'],
  ['Flight info', 'airplane', 'The rule is met once the flight details are added.'],
];
/** Payment rule (`RULE_PAY`): Study Abroad programs only. */
export const RULE_PAYMENT: readonly [string, string, string] = ['Payment', 'wallet-money', 'The rule is met when the payment matches this amount.'];
/** The type row of a rule: `[name, icon, line]`; an unknown type falls back to True/False. */
export const ruleType = (t?: string) => [...RULE_TYPES, RULE_PAYMENT].find((x) => x[0] === t) ?? RULE_TYPES[0];

export type RuleType = (typeof RULE_TYPES)[number][0] | 'Payment';

/** A reminder attached to a rule. */
export interface RuleReminder { ch: string; days: string; tpl: string }
/** "When the stage starts" / "2 days after the stage starts" (prototype `remWhen`). */
export const reminderWhen = (r: RuleReminder) => (+r.days ? `${+r.days} day${+r.days === 1 ? '' : 's'} after the stage starts` : 'When the stage starts');

export interface RuleCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'onSelect'> {
  /** Id of the rule in the list (prototype `data-key`): keeps the card (and the focus in it) when the list changes. */
  'data-key'?: string;
  /** `rule` (default) or `reminder` (the prototype builds the reminder from the rule card; it is not designed in Figma). */
  kind?: 'rule' | 'reminder';
  /** Rule / reminder name. */
  name: string;
  /** Reminder message (`reminder` only). */
  msg?: string;
  /** Rule type. */
  type?: RuleType;
  /** Open for editing. A closed rule shows one line: name, "Not linked yet", Internal, reminders, type. */
  selected?: boolean;
  /** Required: a red * after the name, and a Program question / Document type rule must be linked before publishing. */
  required?: boolean;
  /** `Public` (default) or `Internal`. */
  visibility?: 'Public' | 'Internal';
  /** Helper note shown to the student. */
  note?: string;
  noteOpen?: boolean;
  /** Reminders of the rule. */
  reminders?: RuleReminder[];
  /** A Program question / Document type rule that is not linked yet: "Not linked yet" pill. */
  unlinked?: boolean;
  /** Payment condition (`=`, `>=` …). */
  cond?: string;
  /** Payment amount. */
  amount?: string;
  /** True/False options. */
  opts?: string[];
  /** Index of the option that achieves the rule. */
  pick?: number;
  /** Program question: title of the linked question ('' = none). */
  question?: string;
  /** Program question: the linked question has a list of answers (choice or country types): the answer is picked, else typed. */
  questionChoice?: boolean;
  /** Program question: the required answer. */
  answer?: string;
  /** Program question: the program has questions to link (changes the hint). */
  hasQuestions?: boolean;
  /** Document type: name of the linked document ('' = none). */
  document?: string;
  /** Document type: the program has documents to link (changes the hint). */
  hasDocuments?: boolean;
  onSelect?: () => void;
  onName?: (v: string) => void;
  onMsg?: (v: string) => void;
  /** Type button pressed (opens the type menu). */
  onTypeClick?: () => void;
  /** Note button pressed. */
  onToggleNote?: () => void;
  onNote?: (v: string) => void;
  /** Condition button pressed (opens the condition menu). */
  onCondClick?: () => void;
  onAmount?: (v: string) => void;
  onPick?: (j: number) => void;
  onOpt?: (j: number, v: string) => void;
  onDelOpt?: (j: number) => void;
  onAddOpt?: () => void;
  onQuestionClick?: () => void;
  onAnswerClick?: () => void;
  onAnswer?: (v: string) => void;
  onDocumentClick?: () => void;
  /** Public / Internal button pressed (opens the menu). */
  onVisibilityClick?: () => void;
  /** "Add Reminder" / "Reminders (n)" pressed. */
  onAddReminder?: () => void;
  /** The pencil of reminder `j`. */
  onEditReminder?: (j: number) => void;
  /** The trash of reminder `j`. */
  onDeleteReminder?: (j: number) => void;
  onDuplicate?: () => void;
  onRequired?: (v: boolean) => void;
  /** Trash on the card. */
  onDelete?: () => void;
}

const bind = (v: string | undefined, on?: (v: string) => void) => (on ? { value: v ?? '', onChange: (e: { target: { value: string } }) => on(e.target.value) } : { defaultValue: v ?? '' });
const Chev = () => <svg width="8" height="5" viewBox="0 0 8 5" fill="var(--c-grey-1000)" aria-hidden="true"><path d="M0 0h8L4 5Z" /></svg>;
const Sep = () => <span className="w-px h-5 bg-primary-200 mx-3" />;
const FootBtn = ({ icon, label, onClick }: { icon: string; label: string; onClick?: () => void }) => (
  <button type="button" className="inline-flex items-center gap-2 h-8 px-1 rounded hover:text-primary-1000 transition" onClick={(e) => { e.stopPropagation(); onClick?.(); }}><Icon name={icon} size={18} />{label}</button>
);
const Pick = ({ label, value, ph, onClick }: { label: string; value?: string; ph: string; onClick?: () => void }) => (
  <div className="fl flex-1 min-w-0">
    <label>{label}</label>
    <button type="button" className="fl-box flex items-center justify-between gap-2 text-sm text-left" aria-haspopup="menu" aria-expanded="false" onClick={onClick}>
      <span className={clsx('truncate', !value && 'text-grey-500')}>{value || ph}</span><Icon name="v:chevD" size={16} />
    </button>
  </div>
);

/** Rule (or reminder) card of the stage builder (prototype `ruleCard`): a one-line summary, or — when selected — name with a note, type, the line of that type and what it needs (options, amount, question, document), reminders, Public / Internal, Delete, Duplicate, Required. */
export function RuleCard({
  kind = 'rule', name, msg, type = 'True/False', selected, required, visibility = 'Public', note, noteOpen, reminders = [], unlinked, cond = '=', amount = '', opts = [], pick,
  question = '', questionChoice, answer = '', hasQuestions, document = '', hasDocuments,
  onSelect, onName, onMsg, onTypeClick, onToggleNote, onNote, onCondClick, onAmount, onPick, onOpt, onDelOpt, onAddOpt, onQuestionClick, onAnswerClick, onAnswer, onDocumentClick,
  onVisibilityClick, onAddReminder, onEditReminder, onDeleteReminder, onDuplicate, onRequired, onDelete, className, ...rest
}: RuleCardProps) {
  if (kind === 'reminder') {
    return (
      <div className={clsx('wcard p-4 mb-4', className)} draggable {...rest}>
        <div className="flex justify-center -mt-1 mb-2 cursor-grab"><Icon name="v:drag" size={16} color="var(--c-primary-300)" /></div>
        <div className="flex gap-3 items-center">
          <div className="fl flex-1"><label>Reminder Name</label><input {...bind(name, onName)} /></div>
          <button type="button" className="iconbtn !h-12 !w-12" aria-label="Delete reminder" onClick={onDelete}><Icon name="v:trash" size={18} color="var(--c-grey-800)" /></button>
        </div>
        <div className="fl mt-4"><label>Message</label><input {...bind(msg ?? '', onMsg)} /></div>
      </div>
    );
  }
  const T = ruleType(type);
  const drag = <div className="flex justify-center -mt-1 mb-3 cursor-grab"><Icon name="v:drag" size={16} color="var(--c-primary-300)" /></div>;
  const internal = visibility === 'Internal';

  if (!selected) {
    const pick1 = { onClick: onSelect, onKeyDown: (e: { key: string; preventDefault: () => void }) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect?.(); } } };
    return (
      <div role="button" tabIndex={0} aria-label={`Edit rule ${name || 'Untitled rule'}`} className={clsx('wcard qdef p-4 mb-3 transition', className)} draggable {...pick1} {...rest}>
        {drag}
        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0 flex items-center gap-2">
            <span className={clsx('text-sm truncate', name ? 'text-grey-1000' : 'text-grey-500')}>{name || 'Untitled rule'}{required ? <>{' '}<span className="text-red-600" aria-label="Required">*</span></> : null}</span>
            {unlinked ? <span className="pill !h-6 !px-2.5 !text-xs bg-secondary-100 text-secondary-1100 shrink-0" data-unlinked>Not linked yet</span> : null}
            {internal ? <span className="pill !h-6 !px-2.5 !text-xs bg-grey-100 text-grey-700 shrink-0">Internal</span> : null}
            {reminders.length ? <span className="inline-flex items-center gap-1 text-xs text-grey-600 shrink-0"><Icon name="v:remF" size={16} color="var(--c-grey-700)" />{reminders.length}</span> : null}
          </div>
          <span className="inline-flex items-center gap-2 h-9 px-3 rounded-xl bg-primary-50 text-sm text-grey-800 shrink-0"><Icon name={`vx:${T[1]}`} size={18} color="var(--c-primary-1000)" />{type}</span>
        </div>
      </div>
    );
  }

  let cfg: ReactNode = null;
  if (type === 'True/False') {
    cfg = (
      <div className="flex flex-col gap-3 mt-3" role="radiogroup" aria-label="Passing option">
        {opts.map((o, j) => (
          <div key={j} className="flex items-center gap-3">
            <button type="button" className={clsx('w-4 h-4 rounded-full border flex items-center justify-center shrink-0', pick === j ? 'border-primary-1000' : 'border-grey-300')} role="radio" aria-checked={pick === j} aria-label={`Passing option: ${o}`} onClick={() => onPick?.(j)}>
              {pick === j ? <span className="w-2 h-2 rounded-full bg-primary-1000" /> : null}
            </button>
            <div className="fl flex-1"><label>Option {j + 1}</label><input {...bind(o, onOpt ? (v) => onOpt(j, v) : undefined)} /></div>
            <button type="button" className={clsx('p-2 rounded hover:bg-red-100', opts.length <= 2 && 'opacity-30 pointer-events-none')} disabled={opts.length <= 2} aria-label={`Remove option ${o}`} onClick={() => onDelOpt?.(j)}><Icon name="v:trash" size={18} color="var(--c-grey-800)" /></button>
          </div>
        ))}
        <button type="button" className="dash h-11 inline-flex items-center justify-center gap-2" onClick={onAddOpt}><Icon name="v:plus" size={16} color="var(--c-primary-1000)" strokeWidth={2} />Add option</button>
      </div>
    );
  } else if (type === 'Payment') {
    cfg = (
      <div className="flex items-center gap-4 mt-4">
        <div className="fl w-[120px]"><label>Condition</label><button type="button" className="fl-box flex items-center justify-between text-sm" aria-haspopup="menu" aria-expanded="false" onClick={onCondClick}><span>{cond}</span><Icon name="v:chevD" size={16} /></button></div>
        <div className="fl flex-1"><label>Amount</label><input inputMode="numeric" placeholder="e.g. 300" {...bind(amount, onAmount)} /></div>
      </div>
    );
  } else if (type === 'Program question') {
    cfg = (
      <>
        <div className="flex items-center gap-4 mt-4">
          <Pick label="Question" value={question} ph="Select a question" onClick={onQuestionClick} />
          {question && questionChoice ? <Pick label="Required answer" value={answer} ph="Select the answer" onClick={onAnswerClick} /> : (
            <div className="fl flex-1 min-w-0"><label>Required answer</label><input data-rans disabled={!question} placeholder={question ? 'Type the answer' : 'Select a question first'} {...bind(answer, onAnswer)} /></div>
          )}
        </div>
        {question ? null : <div className="mt-3"><HintBox>{hasQuestions ? 'Not linked yet. Pick a question, or link it after you add the question in the Application step.' : 'Not linked yet. There are no questions yet. Add them in the Application step, then come back to link this rule.'}</HintBox></div>}
      </>
    );
  } else if (type === 'Document type') {
    cfg = (
      <>
        <div className="flex items-center gap-4 mt-4"><Pick label="Document" value={document} ph="Select a document" onClick={onDocumentClick} /></div>
        {document ? null : <div className="mt-3"><HintBox>{hasDocuments ? 'Not linked yet. Pick a document, or link it after you add the document in the Documents step.' : 'Not linked yet. There are no documents yet. Add them in the Documents step, then come back to link this rule.'}</HintBox></div>}
      </>
    );
  }
  return (
    <div className={clsx('wcard qsel p-4 mb-3', className)} draggable {...rest}>
      {drag}
      <div className="flex gap-4 items-start">
        <div className="fl flex-1 min-w-0">
          <label>Rule Name</label>
          <div className="fl-box flex items-center gap-2 !px-3">
            <input className="flex-1 min-w-0 bg-transparent outline-none text-sm !h-auto" placeholder="e.g. Agreement" aria-label="Rule name" {...bind(name, onName)} />
            <button
              type="button"
              className={clsx('w-8 h-8 rounded-full inline-flex items-center justify-center shrink-0', note || noteOpen ? 'bg-primary-100 text-primary-1000' : 'bg-grey-100 text-grey-700 hover:bg-primary-100')}
              aria-pressed={!!noteOpen}
              aria-label={note ? 'Edit note' : 'Add note'}
              data-tip={note ? 'Edit note' : 'Add note'}
              onClick={onToggleNote}
            ><Icon name="vx:message-text" size={18} /></button>
          </div>
        </div>
        <button type="button" className="h-12 w-[220px] rounded-xl border border-primary-200 bg-white px-4 flex items-center gap-2 text-sm font-medium text-grey-1000 hover:bg-primary-50" aria-haspopup="menu" aria-expanded="false" aria-label={`Rule type: ${type}`} onClick={onTypeClick}>
          <Icon name={`vx:${T[1]}`} size={20} color="var(--c-primary-1000)" /><span className="flex-1 text-left truncate">{type}</span><Chev />
        </button>
      </div>
      {noteOpen ? <div className="fl mt-4"><label>Note</label><input placeholder="Helper text shown to the student" {...bind(note ?? '', onNote)} /></div> : null}
      <div className="text-sm text-grey-800 mt-4" data-rule-line>{T[2]}</div>
      {cfg}
      {reminders.length ? (
        <div className="flex flex-col gap-2 mt-4" data-rems>
          {reminders.map((r, j) => (
            <div key={j} className="h-11 rounded-xl border border-primary-200 pl-3 pr-1 flex items-center gap-2 text-sm">
              <span className="text-primary-1000"><Icon name="v:remF" size={18} /></span>
              <span className="flex-1 min-w-0 truncate text-grey-900">{r.ch} · {reminderWhen(r)} · <span className="text-grey-600">{r.tpl}</span></span>
              <button type="button" className="iconbtn !w-9 !h-9 !border-0" aria-label="Edit reminder" onClick={() => onEditReminder?.(j)}><Icon name="v:edit" size={16} /></button>
              <button type="button" className="iconbtn !w-9 !h-9 !border-0" aria-label="Delete reminder" onClick={() => onDeleteReminder?.(j)}><Icon name="v:trash" size={16} /></button>
            </div>
          ))}
        </div>
      ) : null}
      <div className="h-px bg-primary-200 mt-4 mb-3" />
      <div className="flex items-center justify-between gap-2 flex-wrap text-sm text-grey-700">
        <button type="button" className="inline-flex items-center gap-2 h-8 px-1 rounded font-medium hover:text-primary-1000" aria-haspopup="menu" aria-expanded="false" aria-label={`Visibility: ${visibility}`} onClick={onVisibilityClick}>
          <Icon name={internal ? 'vx:profile-2user' : 'vx:global'} size={18} color="var(--c-primary-1000)" />{visibility}<Icon name="v:chevD" size={14} />
        </button>
        <div className="flex items-center">
          <FootBtn icon="v:remF" label={reminders.length ? `Reminders (${reminders.length})` : 'Add Reminder'} onClick={onAddReminder} /><Sep />
          <FootBtn icon="v:trash" label="Delete" onClick={onDelete} /><Sep />
          <FootBtn icon="v:copy" label="Duplicate" onClick={onDuplicate} /><Sep />
          <span className="inline-flex items-center gap-2 h-8">Required<Switch aria-label="Required" checked={!!required} onChange={onRequired} /></span>
        </div>
      </div>
    </div>
  );
}
