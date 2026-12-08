import { Avatar } from '@/components/atoms/Avatar';
import { ParticipantStatus } from '@/components/atoms/Tag';
import { NameLine } from '@/components/molecules/NameLine';

export interface NameCellProps {
  /** Name. */
  name: string;
  /** Code line (lead id, application id). */
  code: string;
  /** `lead` = name line with archived / duplicate markers (`nameCell`) · `plain` = name and code (`nmC`) · `participant` = avatar, name, code and participant status (`paxName`). */
  variant?: 'lead' | 'plain' | 'participant';
  /** Lead: archived marker. */
  archived?: boolean;
  /** Lead: duplicate marker. */
  duplicate?: boolean;
  /** Participant: status; anything but `Active` shows beside the code (red for `Withdrawal`). */
  participantStatus?: string;
}

/** Name column cell: the name over a grey code line. Three looks, as the prototype's lead, application and participant tables use them. */
export function NameCell({ name, code, variant = 'lead', archived, duplicate, participantStatus = 'Active' }: NameCellProps) {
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
        <span className="sub2"><span className="cell">{code}</span>{participantStatus !== 'Active' ? <ParticipantStatus status={participantStatus} danger={participantStatus === 'Withdrawal'} /> : null}</span>
      </div>
    </div>
  );
}
