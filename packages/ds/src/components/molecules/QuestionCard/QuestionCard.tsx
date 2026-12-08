import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Switch } from '@/components/atoms/Switch';

/** The 20 answer types of an application question and their icon (prototype `QTYPES`). The first eight are in Figma, the rest are the prototype's own proposal. */
export const QTYPES: ReadonlyArray<readonly [string, string]> = [
  ['Short Answer', 'qText'], ['Paragraph', 'qPara'], ['Checklist', 'qCheck'], ['Radio', 'qCheck'], ['Dropdown', 'qDrop'], ['Date', 'calendar'], ['Phone Number', 'qPhone'], ['URL Link', 'qLink'],
  ['Email', 'mail'], ['Number', 'math'], ['Time', 'clock'], ['Date Range', 'calendar'], ['Yes / No', 'qCheck'], ['Rating', 'crown'], ['Linear Scale', 'activity'], ['Country', 'globe'], ['Address', 'pin'], ['Full Name', 'userP'], ['Signature', 'edit'], ['File Upload', 'paperclip'],
];
/** Types whose answers are a list the admin writes (prototype `CHOICE`). */
export const CHOICE_TYPES = ['Checklist', 'Radio', 'Dropdown', 'Countries Multi-select', 'Yes / No'] as const;

export interface QuestionCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect' | 'title'> {
  /** Question text. Empty shows "Untitled question". */
  title: string;
  /** Answer type: one of `QTYPES` or `Countries Multi-select`. */
  type?: string;
  /** `question` (default) or `core`: a core question of the profile, only shown, hidden or made required. */
  kind?: 'question' | 'core';
  /** Open for editing. Collapsed shows the one-line summary. */
  selected?: boolean;
  /** Required. */
  required?: boolean;
  /** Fixed question linked to the student profile: type is locked, a "Fixed" tag shows. */
  fixed?: boolean;
  /** System name of a fixed question; shown under the title when the title was renamed. */
  sysName?: string;
  /** Hidden from this program (core questions): faded. */
  hidden?: boolean;
  /** A follow-up question of another question: no drag attribute, no follow-up buttons, "Only shown when" before the toggle. */
  child?: boolean;
  /** Answers of a choice type. */
  answers?: string[];
  /** Number of follow-ups under this question (collapsed badge). */
  followUps?: number;
  /** Follow-ups per answer (the number on each answer's "+ Follow-up" button). */
  followUpCounts?: number[];
  /** The note field is open. */
  noteOpen?: boolean;
  /** Helper note. */
  note?: string;
  onSelect?: () => void;
  onTitle?: (v: string) => void;
  onNote?: (v: string) => void;
  onToggleNote?: () => void;
  /** Type button pressed (opens the type menu). */
  onTypeClick?: () => void;
  onAnswer?: (j: number, v: string) => void;
  onAddAnswer?: () => void;
  onDeleteAnswer?: (j: number) => void;
  /** Follow-up button of answer `j` pressed. */
  onFollowUp?: (j: number) => void;
  onDelete?: () => void;
  onDuplicate?: () => void;
  onToggleHide?: () => void;
  onRequired?: (v: boolean) => void;
}

const bind = (v: string | undefined, on?: (v: string) => void) => (on ? { value: v ?? '', onChange: (e: { target: { value: string } }) => on(e.target.value) } : { defaultValue: v ?? '' });
const Sep = () => <span className="w-px h-5 bg-primary-200 mx-3" />;
const FixedTag = () => (
  <span className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full bg-primary-100 text-primary-1000 text-xs font-medium shrink-0" title="Fixed: type is locked" data-fixed-tag>
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>Fixed
  </span>
);
const FootBtn = ({ icon, label, onClick }: { icon: string; label: string; onClick?: () => void }) => (
  <button type="button" className="inline-flex items-center gap-2 h-8 px-1 rounded hover:text-primary-1000 transition" onClick={onClick}><Icon name={icon} size={18} />{label}</button>
);

/** Question card of the application builder (prototype `qCard`): collapsed summary or open editor, for all 20 answer types, fixed (locked type) and core questions. */
export function QuestionCard({
  title, type = 'Short Answer', kind = 'question', selected, required, fixed, sysName, hidden, child, answers = [], followUps = 0, followUpCounts = [], noteOpen, note,
  onSelect, onTitle, onNote, onToggleNote, onTypeClick, onAnswer, onAddAnswer, onDeleteAnswer, onFollowUp, onDelete, onDuplicate, onToggleHide, onRequired, className, ...rest
}: QuestionCardProps) {
  const ti = QTYPES.find((t) => t[0] === type)?.[1] ?? 'question';
  const tIcon = `v:${type === 'Countries Multi-select' ? 'question' : ti}`;
  const choice = (CHOICE_TYPES as readonly string[]).includes(type);
  const root = child ? { 'data-child': '1' } : { draggable: true, 'data-drag': 'q' };
  const drag = <div className="flex justify-center -mt-1 mb-2 cursor-grab"><Icon name="v:drag" size={16} color="var(--c-primary-300)" /></div>;
  const sysLbl: ReactNode = fixed ? <div className="text-xs text-grey-500 mt-1 truncate" data-syslbl hidden={title === sysName}>System name: {sysName}</div> : null;
  const reqToggle = (
    <span className="inline-flex items-center gap-2 h-8">{child ? <span className="text-xs text-grey-500" data-only-shown>Only when shown ·</span> : null}Required *<Switch checked={!!required} aria-label="Required" onChange={onRequired} /></span>
  );
  const pick = { onClick: onSelect, onKeyDown: (e: { key: string; preventDefault: () => void }) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect?.(); } } };

  if (kind === 'core') {
    if (!selected) {
      return (
        <div {...root} role="button" tabIndex={0} aria-label={`Select question ${title}`} className={clsx('wcard qdef p-4 mb-3 transition', hidden && 'opacity-60', className)} {...pick} {...rest}>
          {drag}
          <div className="h-12 rounded-xl border border-primary-200 flex items-center gap-2 px-3 text-sm text-grey-900 bg-white">
            <Icon name="v:calendar" size={18} color="var(--c-grey-800)" /><span className="flex-1 truncate">{title}</span>
            <span className="pill !h-6 !px-2 !text-[11px] bg-grey-100 text-grey-700">Core</span>
            {required ? <span className="text-xs text-grey-600">Required *</span> : null}
          </div>
        </div>
      );
    }
    return (
      <div {...root} className={clsx('wcard qsel p-4 mb-3 transition', hidden && 'opacity-60', className)} {...rest}>
        {drag}
        <div className="h-12 rounded-xl border border-primary-200 flex items-center gap-2 px-3 text-sm text-grey-900 bg-white"><Icon name="v:calendar" size={18} color="var(--c-grey-800)" />{title}</div>
        <div className="flex items-center justify-between mt-3">
          <span className="pill !h-7 bg-grey-100 text-grey-700 !text-[13px]">Core</span>
          <div className="flex items-center text-sm text-grey-600">
            <FootBtn icon={hidden ? 'v:eyeOff' : 'v:eye'} label={hidden ? 'Show in this program' : 'Hide from this program'} onClick={onToggleHide} /><Sep />
            <FootBtn icon="v:copy" label="Duplicate" onClick={onDuplicate} /><Sep />{reqToggle}
          </div>
        </div>
      </div>
    );
  }

  if (!selected) {
    return (
      <div {...root} role="button" tabIndex={0} aria-label={`Select question ${title || 'Untitled question'}`} className={clsx('wcard qdef p-4 mb-3 transition', className)} {...pick} {...rest}>
        {drag}
        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <div className={clsx('text-sm truncate', title ? 'text-grey-1000' : 'text-grey-500')}>{title || 'Untitled question'}{required ? <>{' '}<span className="text-red-600">*</span></> : null}</div>
            {sysLbl}
          </div>
          <span className="inline-flex items-center gap-2 h-9 px-3 rounded-xl bg-primary-50 text-sm text-grey-800 shrink-0"><span className="text-primary-1000"><Icon name={tIcon} size={18} /></span>{type}</span>
        </div>
        {fixed || (!child && followUps) ? (
          <div className="mt-2 flex items-center gap-2">
            {fixed ? <FixedTag /> : null}
            {!child && followUps ? <span className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full bg-secondary-100 text-secondary-1100 text-xs font-medium" data-fu-badge>{followUps} follow-up{followUps > 1 ? 's' : ''}</span> : null}
          </div>
        ) : null}
        {choice && answers.length ? <div className="text-xs text-grey-600 mt-2 truncate">{answers.filter(Boolean).slice(0, 4).join(' · ') || 'No answers yet'}</div> : null}
      </div>
    );
  }

  return (
    <div {...root} className={clsx('wcard qsel p-4 mb-3', className)} {...rest}>
      {drag}
      <div className="flex gap-4 items-start">
        <div className="flex-1">
          <div className="fl">
            <label>{fixed ? 'Question name (shown to students)' : 'Question'}</label>
            <div className="fl-box flex items-center gap-2 !px-3">
              <input className="flex-1 min-w-0 bg-transparent outline-none text-sm !h-auto" aria-label="Question" {...bind(title, onTitle)} />
              <button type="button" className="pill !h-7 bg-secondary-100 text-secondary-1100 shrink-0 hover:bg-secondary-200" onClick={onToggleNote}><Icon name="v:note" size={14} color="var(--c-secondary-1000)" />Add Note</button>
            </div>
          </div>
          {sysLbl}
        </div>
        <button
          type="button"
          className={clsx('h-12 w-[220px] rounded-xl border px-3 flex items-center gap-2 text-sm font-medium', fixed ? 'border-primary-100 bg-grey-50 text-grey-500 cursor-not-allowed' : 'border-primary-200 bg-white text-grey-1000 hover:bg-primary-50')}
          {...(fixed ? { disabled: true, 'aria-disabled': true, title: 'Fixed questions keep their type' } : { 'aria-haspopup': 'menu' as const, 'aria-expanded': false, onClick: onTypeClick })}
        >
          <span className="text-primary-1000"><Icon name={tIcon} size={20} /></span><span className="flex-1 text-left truncate">{type}</span>
          <svg width="8" height="5" viewBox="0 0 8 5" fill="var(--c-grey-1000)"><path d="M0 0h8L4 5Z" /></svg>
        </button>
      </div>
      {noteOpen ? <div className="fl mt-3"><label>Note</label><input placeholder="Helper text shown to the student" {...bind(note, onNote)} /></div> : null}
      <div className="flex gap-3 mt-3">
        <label className="dash h-10 px-4 inline-flex items-center gap-2 cursor-pointer !text-grey-600 !font-normal text-xs"><Icon name="v:upload" size={16} color="var(--c-primary-1000)" /><span className="text-[13px]">Upload file</span><span className="text-[10px]">Max size 10 Mb</span><input type="file" className="hidden" /></label>
        <button type="button" className="dash h-10 px-4 inline-flex items-center gap-2 text-[13px] !font-normal"><Icon name="v:calAdd" size={16} color="var(--c-primary-1000)" />Link any answers with date</button>
      </div>
      {choice ? (
        <>
          <div className="text-sm font-medium text-grey-1000 mt-4 mb-3">Answers :</div>
          <div className="flex flex-col gap-3">
            {answers.map((a, j) => {
              const n = followUpCounts[j] ?? 0;
              return (
                <div key={j} className="flex items-center gap-2">
                  <span className="cursor-grab"><Icon name="v:drag" size={16} color="var(--c-primary-300)" /></span>
                  <input className="inp !bg-white flex-1 !h-12" aria-label={`Answer ${j + 1}`} {...bind(a, onAnswer ? (v) => onAnswer(j, v) : undefined)} />
                  {child ? null : (
                    <button type="button" className="h-10 px-3 rounded-lg border border-dashed border-primary-300 text-primary-1000 text-xs font-medium inline-flex items-center gap-1 hover:bg-primary-50 shrink-0" aria-haspopup="menu" aria-expanded="false" onClick={() => onFollowUp?.(j)}>
                      <Icon name="v:plus" size={14} />Follow-up{n ? <>{' '}<span className="ml-0.5 px-1.5 rounded-full bg-primary-100">{n}</span></> : null}
                    </button>
                  )}
                  <button type="button" className="p-2 rounded hover:bg-red-100" aria-label="Remove answer" onClick={() => onDeleteAnswer?.(j)}><Icon name="v:trash" size={18} color="var(--c-grey-800)" /></button>
                </div>
              );
            })}
            <button type="button" className="dash h-12 inline-flex items-center justify-center gap-2" onClick={onAddAnswer}><Icon name="v:addSq" size={16} color="var(--c-primary-1000)" />Add Another Answer</button>
          </div>
        </>
      ) : (
        <div className="mt-4"><div className="inp flex items-center !bg-grey-50 text-grey-600">{type === 'Paragraph' ? 'Long answer text' : `${type} — student answer`}</div></div>
      )}
      <div className={clsx('flex items-center mt-4 text-sm text-grey-600', fixed ? 'justify-between' : 'justify-end')}>
        {fixed ? <FixedTag /> : null}
        <div className="flex items-center"><FootBtn icon="v:trash" label="Delete" onClick={onDelete} /><Sep /><FootBtn icon="v:copy" label="Duplicate" onClick={onDuplicate} /><Sep />{reqToggle}</div>
      </div>
    </div>
  );
}
