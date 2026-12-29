import type { ReactNode } from 'react';
import { Icon } from '@/components/atoms/Icon';

export interface ReviewIssue {
  level: 'err' | 'warn';
  /** Step the problem is in ("Program Info", "Application" …). */
  step: string;
  text: string;
  sub?: string;
  onGo?: () => void;
}

export interface WizardReviewProps {
  /** Already published: the page lists the changes instead of the summary. */
  live?: boolean;
  issues?: ReviewIssue[];
  /** Changes since the last publish, `[step, text]`. */
  changes?: Array<[string, string]>;
  /** Summary cards (`ReviewCard`), shown when not live. */
  summary?: ReactNode;
  /** "What happens when you publish". */
  next: string[];
  /** The publish failed. */
  failed?: boolean;
  onRetry?: () => void;
  /** "Edit" on a changes card. */
  onEditStep?: (step: string) => void;
}

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

/** A card of the review page with an "Edit" link to its step. */
export function ReviewCard({ title, count, onEdit, label, children }: { title: string; count?: string; onEdit?: () => void; label?: string; children: ReactNode }) {
  return (
    <div className="wcard p-5 mb-3">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="text-base font-semibold text-grey-1000">{title}{count !== undefined ? <>{' '}<span className="font-normal text-grey-600">({count})</span></> : null}</div>
        {onEdit ? <button type="button" className="text-sm font-medium text-primary-1000 hover:underline inline-flex items-center gap-1.5 h-8" aria-label={`Edit ${label ?? title}`} onClick={onEdit}><Icon name="v:edit" size={16} />Edit</button> : null}
      </div>
      {children}
    </div>
  );
}
/** Label / value line of a review card. */
export const ReviewRow = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex gap-3 py-1.5 text-sm"><span className="w-[140px] shrink-0 text-grey-600">{label}</span><span className="flex-1 min-w-0 text-grey-1000">{children}</span></div>
);
/** Name / value list of a review card. */
export const ReviewList = ({ items }: { items: Array<[string, string]> }) => (
  <ul className="flex flex-col divide-y divide-primary-100">
    {items.map(([a, b], i) => <li key={i} className="flex items-center justify-between gap-3 py-2 text-sm"><span className="text-grey-1000 truncate">{a}</span><span className="text-grey-600 shrink-0">{b}</span></li>)}
  </ul>
);
export const ReviewNone = ({ children }: { children: ReactNode }) => <div className="text-sm text-grey-600">{children}</div>;

function Issues({ items }: { items: ReviewIssue[] }) {
  return (
    <ul className="divide-y divide-primary-100 mt-2">
      {items.map((x, i) => (
        <li key={i} className="flex items-center gap-3 py-2.5 text-sm">
          <Icon name="v:info" size={18} color={x.level === 'err' ? 'var(--c-red-600)' : '#C2410C'} />
          <span className="flex-1 min-w-0"><span className="block text-grey-1000">{x.text}</span><span className="block text-xs text-grey-600">{x.step}{x.sub ? ` · ${x.sub}` : ''}</span></span>
          <button type="button" className="text-sm font-medium text-primary-1000 hover:underline shrink-0" onClick={x.onGo}>Go to step</button>
        </li>
      ))}
    </ul>
  );
}

/** Body of the "Review before you publish" step (prototype `pgReview`): problems to fix, warnings, the summary or the changes, and what publishing does. */
export function WizardReview({ live, issues = [], changes = [], summary, next, failed, onRetry, onEditStep }: WizardReviewProps) {
  const errs = issues.filter((x) => x.level === 'err');
  const warns = issues.filter((x) => x.level === 'warn');
  const nothing = live && !changes.length;
  const groups = [...new Set(changes.map((x) => x[0]))];
  return (
    <div className="p-6 pb-10 max-w-[1240px] mx-auto">
      <div className="text-lg font-semibold text-grey-1000">{live ? 'Review your changes' : 'Review before you publish'}</div>
      <div className="text-sm text-grey-600 mt-0.5 mb-5">{live ? 'These are the changes since the last time it was published.' : 'Check the details below. You can go back to any step.'}</div>
      {failed ? (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 mb-3 text-sm text-red-700 flex items-center gap-3" role="alert">
          <Icon name="v:info" size={18} color="var(--c-red-600)" />
          <span className="flex-1">We couldn't publish. Nothing you entered was lost.</span>
          <button type="button" className="font-medium underline" onClick={onRetry}>Try again</button>
        </div>
      ) : null}
      <div className="flex gap-4 items-start">
        <div className="flex-1 min-w-0">
          {errs.length ? (
            <div className="rounded-xl border border-red-200 bg-white p-5 mb-3" role="alert" data-rv-err>
              <div className="text-base font-semibold text-red-700">{plural(errs.length, 'thing')} to fix before you publish</div>
              <Issues items={errs} />
            </div>
          ) : (
            <div className="rounded-xl bg-green-50 border border-green-200 px-5 py-4 mb-3 flex items-center gap-3 text-sm text-green-800" role="status" data-rv-ok>
              <Icon name="v:tickCircle" size={22} color="var(--c-green-500)" />
              <span><b className="font-semibold">{nothing ? 'Nothing has changed yet.' : 'Everything required is complete.'}</b> {nothing ? 'Edit a step, then come back to publish.' : 'Review the details, then publish.'}</span>
            </div>
          )}
          {warns.length ? (
            <div className="rounded-xl border border-secondary-300 bg-white p-5 mb-3" data-rv-warn>
              <div className="text-base font-semibold text-grey-1000">Worth a look <span className="font-normal text-sm text-grey-600">You can publish without these.</span></div>
              <Issues items={warns} />
            </div>
          ) : null}
          {live ? groups.map((g) => (
            <ReviewCard key={g} title={g} onEdit={() => onEditStep?.(g)}>
              <ul className="flex flex-col gap-2 text-sm text-grey-900">
                {changes.filter((x) => x[0] === g).map((x, i) => <li key={i} className="flex gap-2"><span className="text-primary-1000 shrink-0" aria-hidden="true">•</span><span className="min-w-0 break-words">{x[1]}</span></li>)}
              </ul>
            </ReviewCard>
          )) : summary}
        </div>
        <div className="w-[360px] shrink-0 sticky top-4">
          <div className="wcard p-5">
            <div className="text-base font-semibold text-grey-1000 mb-3">What happens when you publish</div>
            <ul className="flex flex-col gap-3 text-sm text-grey-700">
              {next.map((x) => <li key={x} className="flex gap-2.5"><span className="shrink-0 mt-0.5"><Icon name="v:tickCircle" size={16} color="var(--c-primary-1000)" /></span>{x}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
