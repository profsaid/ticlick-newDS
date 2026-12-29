import { useRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Switch } from '@/components/atoms/Switch';
import { CardClosed } from '@/components/molecules/CardClosed';
import { FileChip } from '@/components/molecules/FileChip';

/** The 13 answer types of an application question and their icon (prototype `QTYPES`, 20 Dec: Saeed's list, in this order). */
export const QTYPES: ReadonlyArray<readonly [string, string]> = [
  ['Short Answer', 'qText'], ['Paragraph', 'qPara'], ['Checklist', 'qCheck'], ['Radio', 'qCheck'], ['Dropdown', 'qDrop'], ['Date', 'calendar'], ['Phone Number', 'qPhone'], ['Email', 'mail'], ['URL Link', 'qLink'], ['Numbers', 'math'], ['Country', 'globe'], ['Multi Country', 'globe'], ['Address', 'pin'],
];
/** Types whose answers are a list the admin writes (prototype `CHOICE`). */
export const CHOICE_TYPES = ['Checklist', 'Radio', 'Dropdown'] as const;

export interface QuestionCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect' | 'title'> {
  /** Question text. Empty shows "Untitled question". */
  title: string;
  /** Answer type: one of `QTYPES`. */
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
  /** A fixed question whose options Ticlick sets (29 Dec): their system names; `answers` = the English labels, `ar` the Arabic ones, `off` the hidden ones. No add, delete or reorder. */
  sys?: string[];
  ar?: string[];
  off?: boolean[];
  onArLabel?: (j: number, v: string) => void;
  /** Option switch pressed. */
  onToggleOption?: (j: number) => void;
  /** An English option label lost focus; `was` = its value when it got focus. */
  onOptionBlur?: (j: number, v: string, was: string) => void;
  /** "Current Year of Study": who sees it (`enrolled` = the first two Enrollment Status options, when that question is in the application). */
  studentsOnly?: { enrolled?: readonly [string, string] };
  /** Number of follow-ups under this question (collapsed badge). */
  followUps?: number;
  /** Follow-ups per answer (the number on each answer's "+ Follow-up" button). */
  followUpCounts?: number[];
  /** The note field is open. */
  noteOpen?: boolean;
  /** Helper note. */
  note?: string;
  /** Name of the file attached to the question. */
  file?: string;
  /** The fixed University question: a Dropdown of the Local Universities (no answers editor) — how many there are. */
  universities?: number;
  onSelect?: () => void;
  onFile?: (file: File) => void;
  onRemoveFile?: () => void;
  /** "Preview": the question as the student sees it. */
  onPreview?: () => void;
  /** "Open Local Universities". */
  onOpenUniversities?: () => void;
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

type OptionListProps = Pick<QuestionCardProps, 'child' | 'onAnswer' | 'onArLabel' | 'onToggleOption' | 'onOptionBlur' | 'onFollowUp'> & { sys: string[]; answers: string[]; ar: string[]; off: boolean[]; followUpCounts: number[]; parentName?: string };

/** The options of a fixed question (prototype `optList`): on / off + English and Arabic label. */
function OptionList({ sys, answers, ar, off, child, parentName, followUpCounts, onAnswer, onArLabel, onToggleOption, onOptionBlur, onFollowUp }: OptionListProps) {
  const liveN = answers.filter((a, j) => a.trim() && !off[j]).length;
  const was = useRef('');
  return (
    <div className="mt-4" data-opts>
      <div className="flex items-baseline gap-2 mb-1"><span className="text-sm font-medium text-grey-1000">Options</span><span className="text-xs text-grey-600" data-opt-n>{liveN} of {answers.length} on</span></div>
      <div className="text-xs text-grey-600 mb-3">Rename an option or switch it off. Switching it off only hides it: answers students already gave stay.</div>
      <div className="flex items-center gap-3 mb-1.5 text-xs text-grey-600 max-md:hidden" aria-hidden="true"><span className="w-[34px] shrink-0" /><span className="flex-1 min-w-0">English label</span><span className="flex-1 min-w-0">Arabic label</span>{child ? null : <span className="w-[118px] shrink-0" />}</div>
      <div className="flex flex-col gap-3">
        {answers.map((a, j) => {
          const isOff = !!off[j], last = !isOff && liveN === 1, n = followUpCounts[j] ?? 0, s = sys[j];
          return (
            <div key={j} data-opt={j}>
              <div className="flex items-center gap-3 max-md:flex-wrap">
                <button type="button" className="toggle" role="switch" aria-checked={!isOff} aria-label={`Show ${s}`} {...(last ? { 'aria-disabled': true, 'data-tip': 'Keep at least one option on' } : {})} onClick={() => onToggleOption?.(j)} />
                <input className={clsx('inp !bg-white flex-1 min-w-0 !h-12 max-md:!flex-none max-md:!w-[calc(100%-46px)]', isOff && '!text-grey-500')} value={a} maxLength={60} placeholder={s} aria-label={`English label for ${s}`}
                  onFocus={(e) => { was.current = e.target.value; }} onChange={(e) => onAnswer?.(j, e.target.value)} onBlur={(e) => onOptionBlur?.(j, e.target.value, was.current)} />
                <input className={clsx('inp !bg-white flex-1 min-w-0 !h-12 max-md:!flex-none max-md:!w-[calc(100%-46px)] max-md:ml-[46px]', isOff && '!text-grey-500')} dir="auto" lang="ar" value={ar[j] ?? ''} maxLength={60} placeholder="Add Arabic label" aria-label={`Arabic label for ${s}`} onChange={(e) => onArLabel?.(j, e.target.value)} />
                {child ? null : (
                  <button type="button" className={clsx('h-10 w-[118px] max-md:ml-[46px] justify-center rounded-lg border border-dashed border-primary-300 text-primary-1000 text-xs font-medium inline-flex items-center gap-1 hover:bg-primary-50 shrink-0', isOff && 'opacity-40 pointer-events-none')} disabled={isOff} aria-haspopup="menu" aria-expanded="false" onClick={() => onFollowUp?.(j)}>
                    <Icon name="v:plus" size={14} strokeWidth={2} />Follow-up{n ? <>{' '}<span className="ml-0.5 px-1.5 rounded-full bg-primary-100">{n}</span></> : null}
                  </button>
                )}
              </div>
              <div className="text-xs text-grey-500 mt-1 ml-[46px]" data-opt-sys hidden={a === s || !a.trim()}>System name: {s}</div>
              {parentName === 'Other Nationality' && j === 0 ? <div className="text-xs text-grey-600 mt-1 ml-[46px] flex items-center gap-1.5" data-on-yes><Icon name="v:globe" size={14} color="#5B31AA" />Opens the country list for the student to choose from.</div> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Question card of the application builder (prototype `qCard`): collapsed summary or open editor, for all 13 answer types, fixed (locked type) and core questions. */
export function QuestionCard({
  sys, ar, off, onArLabel, onToggleOption, onOptionBlur, studentsOnly,
  file, universities, onFile, onRemoveFile, onPreview, onOpenUniversities,
  title, type: typeProp, kind = 'question', selected, required, fixed, sysName, hidden, child, answers = [], followUps = 0, followUpCounts = [], noteOpen, note,
  onSelect, onTitle, onNote, onToggleNote, onTypeClick, onAnswer, onAddAnswer, onDeleteAnswer, onFollowUp, onDelete, onDuplicate, onToggleHide, onRequired, className, ...rest
}: QuestionCardProps) {
  const type = typeProp ?? 'Short Answer';
  const ti = QTYPES.find((t) => t[0] === type)?.[1] ?? 'question';
  const tIcon = `v:${ti}`;
  const isUni = universities !== undefined;
  const options = !!(fixed && sys);
  const choice = (CHOICE_TYPES as readonly string[]).includes(type) && !isUni;
  const live = answers.filter((a, j) => a.trim() && !off?.[j]);
  const summary = live.slice(0, 4).join(' · ') + (live.length > 4 ? ` · +${live.length - 4}` : '');
  const root = child ? { 'data-child': '1' } : { draggable: true, 'data-drag': 'q' };
  const drag = <div className="flex justify-center -mt-1 mb-2 cursor-grab"><Icon name="v:drag" size={16} color="var(--c-primary-300)" /></div>;
  const sysLbl: ReactNode = fixed ? <div className="text-xs text-grey-500 mt-1 truncate" data-syslbl hidden={title === sysName}>System name: {sysName}</div> : null;
  const reqToggle = (
    <span className="inline-flex items-center gap-2 h-8">{child ? <span className="text-xs text-grey-500" data-only-shown>Only when shown ·</span> : null}Required *<Switch checked={!!required} aria-label="Required" onChange={onRequired} /></span>
  );
  const preview = <FootBtn icon="vx:mobile" label="Preview" onClick={onPreview} />;

  if (kind === 'core') {
    if (!selected) {
      return (
        <CardClosed
          {...root} {...rest} className={className} spacing={clsx('mb-3', hidden && 'opacity-60')} onOpen={onSelect}
          aria={`Edit question ${title || 'Untitled question'}`} name={title} placeholder="Untitled question" required={required}
          tags={<span className="pill !h-6 !px-2.5 !text-xs bg-grey-100 text-grey-700 shrink-0">Core</span>}
          typeLabel={typeProp || 'Date'} typeIcon={<Icon name={typeProp ? tIcon : 'v:calendar'} size={18} />}
        />
      );
    }
    return (
      <div {...root} className={clsx('wcard qsel p-4 mb-3 transition', hidden && 'opacity-60', className)} {...rest}>
        {drag}
        <div className="h-12 rounded-xl border border-primary-200 flex items-center gap-2 px-3 text-sm text-grey-900 bg-white"><Icon name="v:calendar" size={18} color="var(--c-grey-800)" />{title}</div>
        <div className="flex items-center justify-between mt-3">
          <span className="pill !h-7 bg-grey-100 text-grey-700 !text-[13px]">Core</span>
          <div className="flex items-center text-sm text-grey-600">
            {preview}<Sep />
            <FootBtn icon={hidden ? 'v:eyeOff' : 'v:eye'} label={hidden ? 'Show in this program' : 'Hide from this program'} onClick={onToggleHide} /><Sep />
            <FootBtn icon="v:copy" label="Duplicate" onClick={onDuplicate} /><Sep />{reqToggle}
          </div>
        </div>
      </div>
    );
  }

  if (!selected) {
    return (
      <CardClosed
        {...root} draggable={!child} {...rest} className={className} onOpen={onSelect}
        aria={`Edit question ${title || 'Untitled question'}`} name={title} placeholder="Untitled question" required={required}
        typeLabel={type} typeIcon={<Icon name={tIcon} size={18} />}
        tags={(
          <>
            {fixed ? <FixedTag /> : null}
            {!child && followUps ? <span className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full bg-secondary-100 text-secondary-1100 text-xs font-medium shrink-0" data-fu-badge>{followUps} follow-up{followUps > 1 ? 's' : ''}</span> : null}
          </>
        )}
        subs={[fixed && title !== sysName ? `System name: ${sysName}` : '', choice && answers.length ? summary || 'No answers yet' : '']}
      />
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
              <input className="flex-1 min-w-0 bg-transparent outline-none text-sm !h-auto" autoComplete="off" aria-label="Question" {...bind(title, onTitle)} />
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
      {studentsOnly ? (
        <div className="mt-4 rounded-xl bg-primary-50 px-4 py-3 flex items-center gap-3 text-sm text-grey-800" data-cy-note>
          <Icon name="v:info" size={20} color="#5B31AA" />
          <span className="flex-1 min-w-0">{studentsOnly.enrolled ? <>Shown only when Enrollment Status is <b className="font-medium">{studentsOnly.enrolled[0]}</b> or <b className="font-medium">{studentsOnly.enrolled[1]}</b>.</> : 'Shown only for students. Add the fixed question Enrollment Status, or everyone will see it.'}</span>
        </div>
      ) : null}
      <FileChip className="mt-3" name={file} onFile={onFile} onRemove={onRemoveFile} />
      {isUni ? (
        <div className="mt-4 rounded-xl bg-primary-50 px-4 py-3 flex items-center gap-3 text-sm" data-uni-note>
          <Icon name="vx:building" size={20} color="var(--c-primary-1000)" />
          <span className="flex-1 min-w-0 text-grey-800">Students pick one of the <b className="font-medium">{universities} universities</b> in Local Universities. To add one, add it there.</span>
          <button type="button" className="text-sm font-medium text-primary-1000 hover:underline shrink-0" onClick={onOpenUniversities}>Open Local Universities</button>
        </div>
      ) : null}
      {options ? (
        <OptionList sys={sys!} answers={answers} ar={ar ?? []} off={off ?? []} child={child} parentName={sysName} followUpCounts={followUpCounts}
          onAnswer={onAnswer} onArLabel={onArLabel} onToggleOption={onToggleOption} onOptionBlur={onOptionBlur} onFollowUp={onFollowUp} />
      ) : choice ? (
        <>
          <div className="text-sm font-medium text-grey-1000 mt-4 mb-3">Answers :</div>
          <div className="flex flex-col gap-3">
            {answers.map((a, j) => {
              const n = followUpCounts[j] ?? 0;
              return (
                <div key={j} className="flex items-center gap-2">
                  <span className="cursor-grab"><Icon name="v:drag" size={16} color="var(--c-primary-300)" /></span>
                  <input className="inp !bg-white flex-1 !h-12" autoComplete="off" aria-label={`Answer ${j + 1}`} {...bind(a, onAnswer ? (v) => onAnswer(j, v) : undefined)} />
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
      ) : null}
      <div className={clsx('flex items-center mt-4 text-sm text-grey-600', fixed ? 'justify-between' : 'justify-end')}>
        {fixed ? <FixedTag /> : null}
        <div className="flex items-center">{preview}<Sep /><FootBtn icon="v:trash" label="Delete" onClick={onDelete} /><Sep /><FootBtn icon="v:copy" label="Duplicate" onClick={onDuplicate} /><Sep />{reqToggle}</div>
      </div>
    </div>
  );
}
