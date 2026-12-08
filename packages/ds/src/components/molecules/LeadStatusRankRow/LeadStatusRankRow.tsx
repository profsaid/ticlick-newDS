import { clsx } from 'clsx';
import { RankTag } from '@/components/atoms/RankTag';
import { Tooltip } from '@/components/atoms/Tooltip';
import { EditableField, NEU } from '@/components/molecules/EditableField';

export interface LeadStatusRankRowProps {
  /** Lead status (one of the 10 live statuses). */
  status: string;
  /** Lead rank. */
  rank: 'Hot' | 'Warm' | 'Cold' | (string & {});
  /** Lead status pressed: open its editor. */
  onOpenStatus?: (cell: HTMLDivElement) => void;
  /** Rank pressed: open its editor. */
  onOpenRank?: (cell: HTMLDivElement) => void;
  className?: string;
}

/**
 * "Status • Rank" line under the name in the side profile (prototype `pvLeadOf` row): a participant who came from a lead keeps the lead Status and Rank, both editable in place.
 */
export function LeadStatusRankRow({ status, rank, onOpenStatus, onOpenRank, className }: LeadStatusRankRowProps) {
  return (
    <Tooltip content="Lead status and rank">
      <div data-v1="" className={clsx('pv-tags mt-1 text-sm min-w-0', className)}>
        <span className="pv-fc"><EditableField type="single" label="Status" value={status} cls={{ [status]: NEU }} onOpen={onOpenStatus} /></span>
        <span className="text-grey-400">•</span>
        <span className="pv-fc"><EditableField type="single" label="Ranks" value={rank} render={(v) => <RankTag value={v} />} onOpen={onOpenRank} /></span>
      </div>
    </Tooltip>
  );
}
