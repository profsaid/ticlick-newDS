import { useEffect, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { reducedMotion } from '@/components/molecules/ParticipantStatusTag/shared';
import { SHELL_BELLON, SHELL_NAVBELL, SHELL_NAVTASK } from './shellIcons';

/** The three things the bell counts: Notifications (unread), Tasks (open), Withdrawals (requests from the Student Portal). Prototype `BELL_TABS()` keys. */
export type BellKey = 'ntf' | 'tasks' | 'wd';

/** Badge colour per kind (prototype `BELL_C`): purple · orange · red. */
export const BELL_COLORS: Record<BellKey, string> = { ntf: 'var(--c-primary-1000)', tasks: 'var(--c-secondary-1000)', wd: 'var(--c-red-600)' };

export interface BellCounts {
  /** Unread notifications. */
  ntf: number;
  /** Open tasks. */
  tasks: number;
  /** Withdrawal requests waiting. */
  wd: number;
}

export interface NotificationBellProps {
  /** What each part counts. A part with 0 is skipped while cycling. */
  counts: BellCounts;
  /** The notifications panel is open: `aria-expanded`, bold bell, cycling paused. */
  open?: boolean;
  /** Show this phase and do not cycle (controlled). Omit to cycle by itself. */
  phase?: BellKey;
  /** The phase changed (cycling). */
  onPhaseChange?: (phase: BellKey) => void;
  /** Cycle every second. `false` stays on the first phase. Default `true`. */
  cycle?: boolean;
  /** Reduced motion: no cycling, the bell with the total. Default: the browser's `prefers-reduced-motion`. */
  reduced?: boolean;
  /** Bell pressed. Gets the phase on show: the prototype opens the panel on that tab (`BELL.cur`). */
  onClick?: (phase: BellKey) => void;
  className?: string;
}

const SQ = 'bell-cy w-12 h-12 flex items-center justify-center rounded-2xl border border-primary-200 hover:bg-primary-50';

/**
 * The status bar bell (prototype `bellIcon`, `bellPaint`, `bellTick`): every second it cycles bell + purple badge (unread) → tasks icon + orange badge (open tasks) → exit icon + red badge (withdrawal requests);
 * a part with 0 is skipped; it pauses on hover, keyboard focus and while the panel is open; with reduced motion it stays the bell with the total.
 * The icon fades out (170 ms) and back in at each change.
 */
export function NotificationBell({ counts, open = false, phase, onPhaseChange, cycle = true, reduced, onClick, className }: NotificationBellProps) {
  const [i, setI] = useState(0);
  const [out, setOut] = useState(false);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const rm = reduced ?? reducedMotion();
  const T: Array<{ k: BellKey; n: number }> = [{ k: 'ntf', n: counts.ntf }, { k: 'tasks', n: counts.tasks }, { k: 'wd', n: counts.wd }];
  const act = T.filter((x) => x.n > 0);
  const total = T.reduce((a, y) => a + y.n, 0);
  const x = rm || (!act.length && !phase) ? { k: 'ntf' as BellKey, n: total } : phase ? { k: phase, n: counts[phase] } : act[i % act.length];
  const paused = useRef(false);
  paused.current = open || hover || focus;
  const idx = useRef(i);
  idx.current = i;

  useEffect(() => {
    if (!cycle || rm || phase) return undefined;
    let t1 = 0;
    let r1 = 0;
    const id = window.setInterval(() => {
      if (paused.current) return;
      setOut(true);
      t1 = window.setTimeout(() => {
        const n = idx.current + 1;
        setI(n);
        r1 = requestAnimationFrame(() => { r1 = requestAnimationFrame(() => setOut(false)); });
        onPhaseChange?.(act[n % Math.max(1, act.length)]?.k ?? 'ntf');
      }, 170);
    }, 1000);
    return () => { window.clearInterval(id); window.clearTimeout(t1); cancelAnimationFrame(r1); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cycle, rm, phase, act.length]);

  const bold = open || focus;
  const svg = x.k === 'tasks' ? SHELL_NAVTASK : x.k === 'ntf' ? (bold ? SHELL_BELLON : SHELL_NAVBELL) : null;
  return (
    <button
      type="button"
      data-act="notif"
      aria-haspopup="dialog"
      aria-expanded={open}
      className={clsx(SQ, className)}
      aria-label={`Notifications — ${counts.ntf} unread, ${counts.tasks} open tasks, ${counts.wd} withdrawal requests`}
      onClick={() => onClick?.(rm ? 'ntf' : x.k)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={(e) => setFocus(e.currentTarget.matches(':focus-visible'))}
      onBlur={() => setFocus(false)}
    >
      {svg ? (
        <span className={clsx('bell-ic', out && 'out')} dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <span className={clsx('bell-ic', out && 'out')}><Icon name="vx:logout" size={24} color="var(--c-grey-800)" /></span>
      )}
      {x.n ? <span className="bell-b" style={{ background: BELL_COLORS[x.k] }} aria-hidden="true">{x.n > 99 ? '99+' : x.n}</span> : null}
    </button>
  );
}
