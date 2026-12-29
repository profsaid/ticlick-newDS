import type { ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { APP_STATUS_COLORS, ProgressRing } from '@/components/atoms/ProgressRing';
import { Tooltip } from '@/components/atoms/Tooltip';

/**
 * The application statuses (prototype `APP_STS`, the review flow of 20 Dec 2026): In progress → Under review → Returned (to the participant) / Approved by partner →
 * the admin approves (final) or returns it to the partner → Returned to partner → Approved. Waiting screening comes before the flow.
 */
export const APPLICATION_STATUSES = ['Waiting screening', 'In progress', 'Under review', 'Returned', 'Approved by partner', 'Returned to partner', 'Approved'] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];
/** The help line under each status in the status menu, and the tooltip of the statuses that have no "who and when". */
export const APPLICATION_STATUS_HELP: Record<ApplicationStatus, string> = {
  'Waiting screening': 'Applied and waiting for the screening call',
  'In progress': 'The participant is filling it',
  'Under review': 'Submitted · waiting for the partner or you',
  Returned: 'Sent back to the participant to fix',
  'Approved by partner': 'The partner approved it · waiting for your final approval',
  'Returned to partner': 'Sent back to the partner to review again',
  Approved: 'Final approval given',
};
/** Admin actions read as verbs in the menu. */
const VERB: Partial<Record<ApplicationStatus, string>> = { Returned: 'Return', Approved: 'Approve', 'Returned to partner': 'Return to partner' };
const MENU_ICON: Record<ApplicationStatus, string> = { 'Waiting screening': 'vx:clock', 'In progress': 'vx:clock', 'Under review': 'vx:clock', Returned: 'vx:rotate-left', 'Approved by partner': 'vx:tick-circle', 'Returned to partner': 'vx:rotate-left', Approved: 'vx:tick-circle' };
/** Menu label of a status (the `current` of the menu). */
export const applicationStatusLabel = (s: ApplicationStatus) => VERB[s] ?? s;
/** The status a picked menu label stands for. */
export const applicationStatusOfLabel = (label: string) => APPLICATION_STATUSES.find((s) => applicationStatusLabel(s) === label) ?? (label as ApplicationStatus);
/** The status menu rows (`DropdownMenu` items, menu `className="app-st"`, `search={false}`): icon, action and help line of each status. */
export const APPLICATION_STATUS_ITEMS = APPLICATION_STATUSES.map((s) => ({
  label: applicationStatusLabel(s), help: APPLICATION_STATUS_HELP[s],
  svg: <span className="inline-flex shrink-0"><Icon name={MENU_ICON[s]} size={18} color={APP_STATUS_COLORS[s]} /></span>,
}));
const AGO = ['Just now', 'Today', 'Yesterday', '2 days ago', '3 days ago', 'Last week'];
/** Tooltip of an application status: who did it and when ("Approved by Travel Gates · 2 days ago"). `at` = when it was changed here; else sample data by the record id. */
export function applicationStatusTip(status: ApplicationStatus, { id, partner, at }: { id?: string; partner?: string; at?: string } = {}): string {
  const pt = partner && partner !== '—' ? partner : 'the partner';
  const when = at || AGO[(Number(String(id ?? '').replace(/\D/g, '')) || 0) % AGO.length];
  if (status === 'Approved by partner') return `Approved by ${pt} · ${when}`;
  if (status === 'Returned to partner') return `Returned to ${pt} · ${when}`;
  if (status === 'Returned') return `Returned to the participant · ${when}`;
  if (status === 'Under review') return `Submitted · ${when}`;
  if (status === 'Approved') return `Final approval · ${when}`;
  return APPLICATION_STATUS_HELP[status] ?? '';
}

/** On hover the ring fills from 0 to its percentage in 600 ms, the number counts up with it. */
function fillRing(cell: HTMLElement, percent: number) {
  const arc = cell.querySelectorAll('.app-ring circle')[1];
  const v = arc?.getAttribute('stroke-dasharray');
  if (!arc || !v || !arc.animate) return;
  const C = v.split(' ')[1];
  arc.animate([{ strokeDasharray: `0 ${C}` }, { strokeDasharray: v }], { duration: 600, easing: 'cubic-bezier(.22,1,.36,1)' });
  const b = cell.querySelector('.app-ring b');
  if (!b || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const t0 = performance.now();
  const step = (t: number) => {
    const k = Math.min(1, (t - t0) / 600);
    b.textContent = String(k < 1 ? Math.round(percent * (1 - (1 - k) ** 3)) : percent);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export interface ApplicationStatusCellProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Application status. Sets the ring and word colour. */
  status: ApplicationStatus;
  /** Share of the application form that is answered, 0–100. */
  percent: number;
  /** The status menu is open (`aria-expanded`). The menu itself is `DropdownMenu` with `APPLICATION_STATUSES` and `current`. */
  open?: boolean;
  /** Tooltip (`applicationStatusTip`). Default "<n>% of the application form answered". */
  tip?: string;
}

/**
 * Application column cell (prototype `appCell`): progress ring (% of the form answered) + status word + chevron. Click opens the status menu.
 * The tooltip says who set the status and when.
 */
export function ApplicationStatusCell({ status, percent, open = false, tip, className, type = 'button', onMouseEnter, ...rest }: ApplicationStatusCellProps) {
  const c = APP_STATUS_COLORS[status] ?? 'var(--c-primary-1000)';
  return (
    <Tooltip content={tip ?? `${percent}% of the application form answered`}>
      <button
        type={type}
        data-v1=""
        className={clsx('app-cell', className)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Application ${percent}% answered, status ${status} — change`}
        onMouseEnter={(e) => { fillRing(e.currentTarget, percent); onMouseEnter?.(e); }}
        {...rest}
      >
        <ProgressRing percent={percent} color={c} />
        <span className="app-st" style={{ color: c }}>{status}</span>
        <Icon name="v:chevD" size={12} color="var(--c-grey-600)" />
      </button>
    </Tooltip>
  );
}
