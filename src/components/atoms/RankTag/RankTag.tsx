import { clsx } from 'clsx';

const RANKS = {
  Hot: ['bg-red-100 text-red-600 border-red-100', '🔥'],
  Warm: ['bg-secondary-100 text-secondary-1100 border-secondary-200', '😊'],
  Cold: ['bg-blue-100 text-blue-700 border-blue-100', '❄️'],
} as const;

export interface RankTagProps {
  /** Lead rank. Empty or '—' shows the dash; any other wording shows a neutral grey tag without emoji. */
  value?: 'Hot' | 'Warm' | 'Cold' | (string & {});
  className?: string;
}

/** Lead rank tag with its emoji (prototype `rankTag`). */
export function RankTag({ value, className }: RankTagProps) {
  if (!value || value === '—') return <span className="cell text-grey-400">—</span>;
  const m: readonly [string, string] = (RANKS as Record<string, readonly [string, string]>)[value] ?? ['bg-grey-50 text-grey-700 border-grey-100', ''];
  return (
    <span className={clsx('rank-tag inline-flex items-center gap-1 h-6 px-2 rounded-md border text-xs font-medium whitespace-nowrap', m[0], className)}>
      {value}
      {m[1] && <span aria-hidden="true">{m[1]}</span>}
    </span>
  );
}
