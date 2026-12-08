import { Avatar } from '@/components/atoms/Avatar';
import { ParticipantStatusPill } from '@/components/molecules/ParticipantStatusPill';
import type { ExitRecord, ProgramStatus } from '@/components/molecules/ParticipantStatusTag/shared';
import { NameLine } from '@/components/molecules/NameLine';

export interface NameCellProps {
  /** Name. */
  name: string;
  /** Code line (lead id, application id). */
  code: string;
  /** `lead` = name line with archived / duplicate markers (`nameCell`) · `plain` = name and code (`nmC`) · `participant` = avatar, name, code and participant status (`paxName`). */
  variant?: 'lead' | 'plain' | 'participant';
  /** Lead: archived marker. Participant: archived record (` · Archived` in the status pill). */
  archived?: boolean;
  /** Lead: duplicate marker. */
  duplicate?: boolean;
  /** Participant: status in this program (v1.1.0). Completed / Exited show a pill beside the code. Default `Active`. */
  status?: ProgramStatus;
  /** Participant: the exit record (the pill reads `Exited · <reason>`). */
  exit?: ExitRecord | null;
  /** Participant: Active with a withdrawal request (orange "Withdrawal requested"). */
  withdrawalRequested?: boolean;
  /** Participant: leave the pill out (the Tracker's Completed / Exited / Archived tab already says it). */
  statusHidden?: boolean;
}

/** Name column cell: the name over a grey code line. Three looks, as the prototype's lead, application and participant tables use them. */
export function NameCell({ name, code, variant = 'lead', archived, duplicate, status = 'Active', exit, withdrawalRequested, statusHidden }: NameCellProps) {
  if (variant === 'lead') return <NameLine name={name} code={code} archived={archived} duplicate={duplicate} />;
  if (variant === 'plain') {
    return (
      <div className="leading-tight min-w-0"><span className="cell text-grey-900">{name}</span><span className="sub2"><span className="cell">{code}</span></span></div>
    );
  }
  return (
    <div className="flex items-center gap-2 min-w-0">
      <Avatar name={name} size={32} />
      <div className="leading-tight min-w-0">
        <span className="cell text-grey-900 font-medium">{name}</span>
        <span className="sub2"><span className="cell">{code}</span>{statusHidden ? null : <ParticipantStatusPill status={status} exit={exit} archived={archived} withdrawalRequested={withdrawalRequested} />}</span>
      </div>
    </div>
  );
}
