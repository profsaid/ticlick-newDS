import { clsx } from 'clsx';

export interface ProgressBarProps {
  /** 0–100. */
  value: number;
  /** Fill colour class. Default `bg-primary-1000`; the payment bar uses `bg-green-500`. */
  fillClassName?: string;
  /** Track colour class. Default `bg-primary-100`; the payment bar uses `bg-green-100`. */
  trackClassName?: string;
  className?: string;
}

/** Thin 6 px progress bar of the side-panel rows (prototype `bar(p, c, bg)`). */
export function ProgressBar({ value, fillClassName = 'bg-primary-1000', trackClassName = 'bg-primary-100', className }: ProgressBarProps) {
  return (
    <div className={clsx('h-1.5 rounded-full my-1.5 overflow-hidden', trackClassName, className)}>
      <div className={clsx('h-full rounded-full', fillClassName)} style={{ width: `${value}%` }} />
    </div>
  );
}

export interface BarRowProps {
  /** Row label (truncated at 144 px). */
  label: string;
  /** The row's number. */
  value: number;
  /** The largest value in the chart: the bar is `value / max`. */
  max: number;
  /** Fill colour, a CSS colour: palette variable such as `var(--c-primary-1000)`. */
  color?: string;
}

/** Label + 10 px bar + number row of the dashboard cards (prototype `npBars` row). */
export function BarRow({ label, value, max, color = 'var(--c-primary-1000)' }: BarRowProps) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-36 text-grey-700 truncate">{label}</span>
      <span className="flex-1 h-2.5 rounded-full bg-grey-100 overflow-hidden">
        <span className="block h-full rounded-full" style={{ width: `${Math.round((value / max) * 100)}%`, background: color }} />
      </span>
      <span className="w-12 text-right tnum text-grey-900">{value}</span>
    </div>
  );
}

export interface StepBarsProps {
  /** Total steps. */
  total: number;
  /** Steps done. */
  done: number;
  /** Colour of the done steps, a CSS colour (the card's stage colour). */
  color: string;
}

/** Segmented step bars of a kanban card (prototype `.kbc-bars` with `.kbs`). */
export function StepBars({ total, done, color }: StepBarsProps) {
  return (
    <span className="kbc-bars">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className="kbs" style={i < done ? { background: color } : undefined} />
      ))}
    </span>
  );
}
