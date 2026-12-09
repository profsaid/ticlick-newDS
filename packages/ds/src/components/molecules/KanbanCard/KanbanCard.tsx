import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Avatar } from '@/components/atoms/Avatar';
import { Icon } from '@/components/atoms/Icon';
import { ParticipantStatusPill } from '@/components/molecules/ParticipantStatusPill';
import type { ExitRecord, ProgramStatus } from '@/components/molecules/ParticipantStatusTag/shared';

/** Progress colour per stage (prototype `KB_C`). Ready / all-done cards use green. */
export const KANBAN_STAGE_COLORS: Record<string, string> = {
  Profile: 'var(--c-primary-1000)',
  Ticket: 'var(--c-blue-500)',
  Interview: 'var(--c-secondary-1000)',
  Visa: 'var(--raw-0694a2)',
  Travel: 'var(--c-green-500)',
};

export interface KanbanCardProps extends Omit<HTMLAttributes<HTMLElement>, 'onClick'> {
  /** Participant name. */
  name: string;
  /** Participant code under the name. */
  code: string;
  /** Stage the card sits in; picks the progress colour. */
  stage: string;
  /** Names of the steps of this stage, in order. */
  steps: string[];
  /** Steps done so far. The next step is `steps[done]`. */
  done: number;
  /** Ready to move to the next stage (all steps done and not the last stage). Default: `done >= steps.length && stage !== 'Travel'`. */
  ready?: boolean;
  /** Status in the program (v1.1.0: the board lists Active participants only, so the pill shows only for an Active participant with a withdrawal request; Completed / Exited are kept for other callers). Default `Active`. */
  status?: ProgramStatus;
  /** Exit record (Exited pill reads `Exited · <reason>`). */
  exit?: ExitRecord | null;
  /** Archived record (` · Archived` in the pill). */
  archived?: boolean;
  /** Withdrawal request waiting (Active): orange "Withdrawal requested" pill at the top right. */
  withdrawalRequested?: boolean;
  /** Partner company: two initials in the orange square. */
  partner?: string;
  /** Assignee name (avatar). Empty shows the dashed "+" circle. */
  assigned?: string;
  /** Selected (profile preview open): primary border and ring. */
  selected?: boolean;
  /** Card pressed (open profile). */
  onOpen?: () => void;
  /** Eye pressed (hover action). */
  onView?: () => void;
  /** Assign pressed (hover action). */
  onAssign?: (anchor: HTMLElement) => void;
  /** Move-to pressed (hover action). */
  /** Move-to pressed; gets the button so a menu can anchor to it. */
  onMove?: (anchor: HTMLElement) => void;
}

/** Participant card of the stage board (prototype `kbCard`, `.kbc`): avatar and name, hover actions, next step, progress bars, partner and assignee. */
export function KanbanCard({ name, code, stage, steps, done, ready, status = 'Active', exit, archived, withdrawalRequested, partner, assigned, selected, onOpen, onView, onAssign, onMove, className, ...rest }: KanbanCardProps) {
  const tot = steps.length;
  const rd = ready ?? (done >= tot && stage !== 'Travel');
  const next = done < tot ? steps[done] : null;
  const c = rd || done >= tot ? 'var(--c-green-500)' : KANBAN_STAGE_COLORS[stage];
  const act = (e: { stopPropagation: () => void; currentTarget: HTMLElement }, fn?: (a: HTMLElement) => void) => { e.stopPropagation(); fn?.(e.currentTarget); };
  return (
    <article
      className={clsx('kbc', rd && 'rd', selected && 'kb-on', className)}
      draggable
      tabIndex={0}
      role="button"
      aria-label={`Open ${name}`}
      data-kbstage={stage}
      onClick={onOpen}
      {...rest}
    >
      <div className="kbc-top">
        <Avatar name={name} size={32} />
        <div className="kbc-id">
          <button type="button" className="kb-name" onClick={(e) => act(e, onOpen)}>{name}</button>
          <span className="kbc-code">{code}</span>
        </div>
        <div className="kbc-tr">
          <ParticipantStatusPill status={status} exit={exit} archived={archived} withdrawalRequested={withdrawalRequested} className="kbc-pstat" />
          <span className="kbc-acts">
            <button type="button" title="Open profile" aria-label={`Open ${name}`} onClick={(e) => act(e, onView ?? onOpen)}><Icon name="v:eye" size={15} /></button>
            <button type="button" title="Assign" aria-label={`Assign ${name}`} aria-haspopup="menu" aria-expanded={false} onClick={(e) => act(e, onAssign)}><Icon name="vx:user-tick" size={15} /></button>
            <button type="button" title="Move to" aria-label={`Move ${name} to another stage`} aria-haspopup="menu" aria-expanded={false} onClick={(e) => act(e, onMove)}><Icon name="v:chevR" size={15} /></button>
          </span>
        </div>
      </div>
      <div className={clsx('kbc-next', rd && 'is-ready')}>
        {rd ? (
          <><Icon name="v:tickCircle" size={14} color="var(--c-green-500)" /><span>Ready to move</span></>
        ) : done >= tot ? (
          <><Icon name="v:tickCircle" size={14} color="var(--c-green-500)" /><span>All steps done</span></>
        ) : (
          <><span className="kbc-lbl">Next</span><span className="truncate">{next}</span></>
        )}
      </div>
      <div className="kbc-foot">
        <span className="kbc-bars">{steps.map((_, i) => <span key={i} className="kbs" style={i < done ? { background: c } : undefined} />)}</span>
        <span className="kbc-cnt">{done}/{tot}</span>
        <span className="kbc-people">
          {partner && <span className="kbc-prt" title={partner}>{partner.split(' ').map((x) => x[0]).slice(0, 2).join('')}</span>}
          {assigned ? <span title={assigned}><Avatar name={assigned} size={22} /></span> : <span className="kbc-un" title="Unassigned"><Icon name="v:plus" size={11} /></span>}
        </span>
      </div>
    </article>
  );
}
