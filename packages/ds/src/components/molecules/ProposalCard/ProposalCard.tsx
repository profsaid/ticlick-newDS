import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

export interface ProposalCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Counsellor's pick: orange border and the "Recommended" bar on top. */
  recommended?: boolean;
  /** School logo text in the square (prototype sample: TUM). */
  logo?: string;
  /** School name. */
  school?: string;
  /** Program name. */
  program?: string;
  /** Program level, after the name. */
  level?: string;
  /** Line under the program: city, duration, mode. */
  meta?: string;
  /** Tag at the top right. Empty hides it. */
  recognised?: string;
  /** Tuition / year value. */
  tuition?: string;
  /** Next intake value. */
  nextIntake?: string;
  /** Application fees value. */
  fees?: string;
  /** Note from the counsellor (name and text). */
  note?: { by: string; text: string };
  /** Eligibility line with the orange icon (e.g. "Close · IELTS 6.0, needs 6.5"). */
  eligibility?: string;
  /** Freshness line (e.g. "Fresh: 12 Sep 2026"). */
  fresh?: string;
  /** The student's answer. */
  answer?: 'yes' | 'no';
  /** Number of questions asked (red badge on "Ask Question"). */
  asks?: number;
  /** Number of views (red badge on "View Program"). */
  views?: number;
  /** Already applied: green "Applied" instead of the button. */
  applied?: boolean;
  onAnswer?: (v: 'yes' | 'no') => void;
  onAsk?: () => void;
  onView?: () => void;
  onApply?: () => void;
}

const Stat = ({ l, v }: { l: string; v: string }) => (
  <div><div className="text-sm text-grey-600">{l}</div><div className="text-base font-medium text-grey-1000">{v}</div></div>
);
const Badge = ({ n }: { n?: number }) => n ? (
  <span className="ml-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-semibold inline-flex items-center justify-center">{n}</span>
) : null;

/** One program of a proposal sent to the student (prototype `propCard`): school, program, key numbers, counsellor note, answer buttons and actions. */
export function ProposalCard({
  recommended, logo = 'TUM', school = 'Technical University of Munich', program = 'MSc Mechanical Engineering', level = 'Undergraduate',
  meta = 'Berlin, Germany · 24 months · On campus', recognised = '✓ Recognised in Egypt', tuition = '€150 fees / semester', nextIntake = 'October 2027', fees = '€150 fees',
  note, eligibility = 'Close · IELTS 6.0, needs 6.5', fresh = 'Fresh: 12 Sep 2026', answer, asks, views, applied, onAnswer, onAsk, onView, onApply, className, ...rest
}: ProposalCardProps) {
  return (
    <div className={clsx('rounded-xl bg-white overflow-hidden mb-4', recommended ? 'border-2 border-secondary-1000' : 'border border-primary-200', className)} {...rest}>
      {recommended && (
        <div className="h-8 bg-secondary-1000 text-grey-1000 text-sm font-medium px-3 flex items-center gap-2"><Icon name="v:crown" size={16} color="var(--c-white)" />Recommended</div>
      )}
      <div className="p-4">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-lg bg-primary-50 border border-primary-100 text-[var(--raw-1f6fb8)] font-bold text-xs flex items-center justify-center shrink-0">{logo}</span>
          <div className="flex-1 min-w-0 leading-snug">
            <div className="text-sm text-grey-700">{school}</div>
            <div className="text-base"><span className="font-medium text-grey-1000">{program}</span> <span className="text-sm text-grey-600">· {level}</span></div>
            <div className="text-xs text-grey-600 mt-1 flex items-center gap-1"><Icon name="v:pin" size={14} />{meta}</div>
          </div>
          {recognised && <span className="pill !h-7 bg-green-50 text-green-700 !text-xs shrink-0">{recognised}</span>}
        </div>
        <div className="grid grid-cols-3 gap-4 bg-grey-50 rounded-lg px-4 py-3 mt-3">
          <Stat l="Tuition / year" v={tuition} /><Stat l="Next intake" v={nextIntake} /><Stat l="Application Fees" v={fees} />
        </div>
        {note && (
          <div className="rounded-lg border border-primary-200 bg-grey-50 px-3 py-2 mt-3 text-sm">
            <div className="text-primary-1000 text-xs mb-0.5">“ Note from {note.by}</div>
            <div className="text-grey-900">{note.text}</div>
          </div>
        )}
        <div className="flex items-center justify-between mt-3 text-xs">
          <span className="inline-flex items-center gap-1.5 text-secondary-1100 font-medium"><Icon name="v:closeC" size={14} color="var(--c-secondary-1000)" />{eligibility}</span>
          <span className="text-green-700 inline-flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-green-600" /><span className="text-grey-700">{fresh}</span></span>
        </div>
        <div className="flex items-center gap-2 mt-3">
          <div className="flex items-center gap-2">
            <button type="button" className={clsx('h-10 px-3 rounded-lg border text-sm inline-flex items-center gap-2 transition', answer === 'yes' ? 'bg-green-50 border-green-100 text-green-700 font-medium' : 'border-primary-200 text-grey-700 hover:bg-primary-50')} aria-pressed={answer === 'yes'} onClick={() => onAnswer?.('yes')}>
              <Icon name={answer === 'yes' ? 'v:tickCircle' : 'v:like'} size={18} color={answer === 'yes' ? 'var(--c-green-500)' : 'var(--c-grey-600)'} />I'm Interested
            </button>
            <button type="button" className={clsx('h-10 px-3 rounded-lg border text-sm inline-flex items-center gap-2 transition', answer === 'no' ? 'bg-red-50 border-red-100 text-red-700 font-medium' : 'border-primary-200 text-grey-700 hover:bg-primary-50')} aria-pressed={answer === 'no'} onClick={() => onAnswer?.('no')}>
              <Icon name="p:x" size={16} color={answer === 'no' ? 'var(--c-red-600)' : 'var(--c-grey-600)'} />Not for me
            </button>
          </div>
          <span className="flex-1" />
          <button type="button" className="h-10 px-3 rounded-lg text-sm text-primary-1000 inline-flex items-center gap-2 hover:bg-primary-50" onClick={onAsk}><Icon name="v:question" size={18} color="var(--c-primary-1000)" />Ask Question<Badge n={asks} /></button>
          <button type="button" className="h-10 px-3 rounded-lg bg-primary-100 text-sm text-primary-1000 inline-flex items-center gap-2 hover:bg-primary-200" onClick={onView}><Icon name="v:eye" size={18} color="var(--c-primary-1000)" />View Program<Badge n={views} /></button>
          {applied
            ? <span className="h-10 px-3 rounded-lg bg-green-50 text-green-700 text-sm font-medium inline-flex items-center gap-2"><Icon name="v:tickCircle" size={18} color="var(--c-green-500)" />Applied</span>
            : <button type="button" className="btn btn-p h-10 px-4 !text-sm" onClick={onApply}>Apply to Program</button>}
        </div>
      </div>
    </div>
  );
}
