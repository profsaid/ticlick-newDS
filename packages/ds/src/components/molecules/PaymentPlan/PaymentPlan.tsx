import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

export type PaymentMode = 'full' | 'inst' | 'none';
export type PlanUnit = 'amt' | 'pct';
export type PlanDue = 'enroll' | 'days' | 'stage' | 'date';

/** One installment. Values are strings, as typed. */
export interface PlanItem {
  id: string;
  name: string;
  /** Amount or percent, as typed. */
  val: string;
  due: PlanDue;
  /** Days after enrollment (`due: 'days'`). */
  days?: string;
  /** Fixed date, `yyyy-mm-dd` (`due: 'date'`). */
  date?: string;
  /** Stage name (`due: 'stage'`); empty shows "Select stage". */
  stage?: string;
}

/** Fields of an installment that can be flagged red. */
export type PlanItemErrors = Partial<Record<'name' | 'val' | 'days' | 'date' | 'stage', boolean>>;

export const PLAN_DUE: Record<PlanDue, string> = { enroll: 'On enrollment', days: 'Days after enrollment', stage: 'Before a stage', date: 'Fixed date' };
export const PLAN_HINT: Record<PaymentMode, string> = {
  full: 'The full amount is due on enrollment.',
  inst: 'Each participant pays on this schedule. Due dates start from their enrollment.',
  none: 'Participants join this program for free.',
};

const r2 = (n: number) => Math.round(n * 100) / 100;
/** Money format of the prototype (`money`). */
export const money = (n: number) => { const v = r2(n); return '$' + v.toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }); };

export interface PaymentModeSegmentProps extends HTMLAttributes<HTMLDivElement> {
  /** Selected mode. */
  mode: PaymentMode;
  onMode?: (m: PaymentMode) => void;
}

/** "Pay in full / Installments / No payment" segmented switch (prototype `planSeg`). */
export function PaymentModeSegment({ mode, onMode, className, ...rest }: PaymentModeSegmentProps) {
  const seg = (v: PaymentMode, l: string) => (
    <button type="button" className={clsx('h-10 px-4 rounded-lg text-sm font-medium transition', mode === v ? 'bg-white text-primary-1000 shadow-sm' : 'text-grey-700 hover:text-grey-1000')} aria-pressed={mode === v} onClick={() => onMode?.(v)}>{l}</button>
  );
  return (
    <div className={clsx('inline-flex p-1 rounded-xl bg-primary-50 border border-primary-100', className)} role="group" aria-label="Payments" {...rest}>
      {seg('full', 'Pay in full')}{seg('inst', 'Installments')}{seg('none', 'No payment')}
    </div>
  );
}

export interface PaymentPlanProps extends HTMLAttributes<HTMLDivElement> {
  /** Program amount (the number typed in "Amount"), 0 when empty. */
  total?: number;
  /** Enter values as amounts ($) or percents (%). */
  unit?: PlanUnit;
  /** Installments (2 to 12). */
  items: PlanItem[];
  /** Red fields per installment id (shown after a failed save). */
  errors?: Record<string, PlanItemErrors>;
  /** Red background on the sum row (the installments do not add up). */
  sumError?: boolean;
  /** Latest allowed date for a "Fixed date" (program end date). */
  maxDate?: string;
  onUnit?: (u: PlanUnit) => void;
  /** Installment count button (2, 3, 4, 6). */
  onCount?: (n: number) => void;
  onEven?: () => void;
  /** Add the remainder to the last installment / take the excess from it. */
  onFix?: () => void;
  onAdd?: () => void;
  onDelete?: (k: number) => void;
  /** Name, value, days or date typed in row `k`. */
  onField?: (k: number, field: 'name' | 'val' | 'days' | 'date', v: string) => void;
  /** "Due" menu button of row `k` pressed. */
  onDueClick?: (k: number) => void;
  /** Stage button of row `k` pressed. */
  onStageClick?: (k: number) => void;
}

const GRID = 'grid-cols-[28px_minmax(140px,1fr)_150px_minmax(0,1.6fr)_40px]';
const bind = (v: string, on?: (v: string) => void) => (on ? { value: v, onChange: (e: { target: { value: string } }) => on(e.target.value) } : { defaultValue: v });

/** Sum line under the installments: "Installments add up to …" or what is left / over, with the fix buttons (prototype `planSumHtml`). */
function PlanSum({ total, unit, items, onFix, onEven }: Pick<PaymentPlanProps, 'total' | 'unit' | 'items' | 'onFix' | 'onEven'>) {
  const pct = unit === 'pct';
  const T = pct ? 100 : total ?? 0;
  const sum = r2(items.reduce((a, it) => a + (parseFloat(it.val) || 0), 0));
  const diff = r2(T - sum);
  const f = (v: number) => (pct ? `${v}%` : money(v));
  if (!pct && !T) return <div className="flex items-center gap-2 text-sm text-grey-600"><Icon name="v:info" size={16} color="var(--c-grey-600)" />Enter the amount first, or switch to percentages.</div>;
  const ok = Math.abs(diff) < 0.005;
  return (
    <div className="flex items-center gap-3 flex-wrap">
      <span className={clsx('inline-flex items-center gap-2 text-sm font-medium', ok ? 'text-green-700' : 'text-red-600')}>
        {ok ? <Icon name="v:tickCircle" size={18} color="var(--raw-057a55)" /> : <Icon name="v:info" size={18} color="var(--c-red-600)" />}
        {ok ? `Installments add up to ${f(T)}` : diff > 0 ? `${f(diff)} left to assign` : `${f(-diff)} over the total`}
      </span>
      <span className="text-sm text-grey-600">{f(sum)} of {f(T)}{pct && total ? ` · ${money(total)}` : ''}</span>
      {ok ? null : (
        <>
          <button type="button" className="ml-auto text-sm font-medium text-primary-1000 hover:underline" onClick={onFix}>{diff > 0 ? 'Add remainder to last' : 'Take excess from last'}</button>
          <button type="button" className="text-sm font-medium text-primary-1000 hover:underline" onClick={onEven}>Split equally</button>
        </>
      )}
    </div>
  );
}

/** Installments editor of a program (prototype `planBlock`, `planRow`, `planSumHtml`): count, split equally, amount / percent, rows with name, value and due rule, and a sum check. */
export function PaymentPlan({
  total = 0, unit = 'amt', items, errors = {}, sumError, maxDate, onUnit, onCount, onEven, onFix, onAdd, onDelete, onField, onDueClick, onStageClick, className, ...rest
}: PaymentPlanProps) {
  const pct = unit === 'pct';
  const un = (v: PlanUnit, l: string) => (
    <button type="button" className={clsx('h-8 px-3 rounded-md text-xs font-semibold', unit === v ? 'bg-primary-1000 text-white' : 'text-grey-700 hover:bg-primary-100')} aria-pressed={unit === v} onClick={() => onUnit?.(v)}>{l}</button>
  );
  const cnt = (n: number) => (
    <button key={n} type="button" className={clsx('h-8 min-w-8 px-2.5 rounded-md text-xs font-semibold', items.length === n ? 'bg-primary-100 text-primary-1000' : 'text-grey-700 hover:bg-primary-50')} aria-pressed={items.length === n} onClick={() => onCount?.(n)}>{n}</button>
  );
  return (
    <div className={clsx('mt-5 rounded-xl border border-primary-200 bg-app-bg/60', className)} {...rest}>
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-primary-100 flex-wrap">
        <div className="flex items-center gap-1 text-xs text-grey-600">Installments<span className="ml-1 inline-flex gap-1">{[2, 3, 4, 6].map(cnt)}</span></div>
        <div className="flex items-center gap-3">
          <button type="button" className="text-xs font-semibold text-primary-1000 hover:underline" onClick={onEven}>Split equally</button>
          <span className="inline-flex p-0.5 rounded-lg border border-primary-200 bg-white" role="group" aria-label="Enter values as">{un('amt', '$ Amount')}{un('pct', '% Percent')}</span>
        </div>
      </div>
      <div className={clsx('px-4 pt-3 grid gap-3 text-xs font-medium text-grey-600', GRID)}><span>#</span><span>Name</span><span>{pct ? 'Percent' : 'Amount'}</span><span>Due</span><span /></div>
      <div className="px-4 pt-2 flex flex-col gap-1">
        {items.map((it, k) => {
          const er = errors[it.id] ?? {};
          const nm = it.name || `installment ${k + 1}`;
          const hint = pct && total && it.val ? money((total * (parseFloat(it.val) || 0)) / 100) : !pct && total && it.val ? `${r2(((parseFloat(it.val) || 0) / total) * 100)}%` : '';
          const sub = it.due === 'days' ? (
            <div className="relative w-[120px] shrink-0">
              <input className={clsx('inp !pr-12', er.days && '!border-red-600')} type="number" min="0" aria-label={`Days after enrollment for ${nm}`} {...bind(it.days ?? '', onField ? (v) => onField(k, 'days', v) : undefined)} />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-grey-600 pointer-events-none">days</span>
            </div>
          ) : it.due === 'date' ? (
            <input type="date" className={clsx('inp !w-[170px] shrink-0', er.date && '!border-red-600')} max={maxDate || undefined} aria-label={`Due date for ${nm}`} {...bind(it.date ?? '', onField ? (v) => onField(k, 'date', v) : undefined)} />
          ) : it.due === 'stage' ? (
            <button type="button" className={clsx('inp !w-[170px] shrink-0 flex items-center justify-between gap-2 text-left', er.stage && '!border-red-600')} aria-haspopup="menu" onClick={() => onStageClick?.(k)}>
              <span className={clsx('truncate', it.stage ? 'text-grey-1000' : 'text-grey-500')}>{it.stage || 'Select stage'}</span><Icon name="v:chevD" size={16} />
            </button>
          ) : null;
          return (
            <div key={it.id} className={clsx('plan-row grid gap-3 items-start', GRID)}>
              <span className="h-12 flex items-center justify-center text-sm font-semibold text-grey-600">{k + 1}</span>
              <div><input className={clsx('inp', er.name && '!border-red-600')} placeholder="e.g. Deposit" aria-label={`Installment ${k + 1} name`} {...bind(it.name, onField ? (v) => onField(k, 'name', v) : undefined)} /></div>
              <div>
                <div className="relative">
                  <input className={clsx('inp !pr-9', er.val && '!border-red-600')} inputMode="decimal" placeholder="0" aria-label={`Installment ${k + 1} ${pct ? 'percentage' : 'amount'}`} {...bind(it.val, onField ? (v) => onField(k, 'val', v) : undefined)} />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-grey-600 pointer-events-none">{pct ? '%' : '$'}</span>
                </div>
                <div className="text-[11px] text-grey-600 mt-1 h-4">{hint}</div>
              </div>
              <div className="flex items-start gap-2 min-w-0">
                <button type="button" className="inp flex-1 min-w-0 flex items-center justify-between gap-2 text-left" aria-haspopup="menu" aria-label={`When installment ${k + 1} is due`} onClick={() => onDueClick?.(k)}>
                  <span className="truncate text-grey-1000">{PLAN_DUE[it.due]}</span><Icon name="v:chevD" size={16} />
                </button>
                {sub}
              </div>
              <button type="button" className={clsx('h-12 w-10 rounded-lg flex items-center justify-center text-grey-600 hover:text-red-600 hover:bg-red-50', items.length <= 2 && 'opacity-30 pointer-events-none')} aria-label={`Remove installment ${k + 1}`} onClick={() => onDelete?.(k)}><Icon name="v:trash" size={18} /></button>
            </div>
          );
        })}
      </div>
      <div className="px-4 pb-3">
        <button type="button" className={clsx('h-10 inline-flex items-center gap-2 text-sm font-medium text-primary-1000 hover:underline', items.length >= 12 && 'opacity-40 pointer-events-none')} onClick={onAdd}><Icon name="v:plus" size={16} />Add installment</button>
      </div>
      <div className={clsx('px-4 py-3 border-t border-primary-100 rounded-b-xl', sumError && 'bg-red-50')} aria-live="polite"><PlanSum total={total} unit={unit} items={items} onFix={onFix} onEven={onEven} /></div>
    </div>
  );
}
