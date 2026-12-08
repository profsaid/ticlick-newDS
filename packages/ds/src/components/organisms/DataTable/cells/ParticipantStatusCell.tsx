import { useEffect, useRef, useState } from 'react';
import { ParticipantStatusTag } from '@/components/molecules/ParticipantStatusTag';
import { ParticipantStatusMenu } from '@/components/molecules/ParticipantStatusMenu';
import type { StatusActionId } from '@/components/molecules/ParticipantStatusMenu';
import type { DoneRecord, ExitRecord, ProgramStatus, WithdrawalRequest } from '@/components/molecules/ParticipantStatusTag/shared';

export interface ParticipantStatusCellProps {
  /** Status in this program. Default `Active`. */
  status?: ProgramStatus;
  /** Program name (tooltip and menu header). */
  program?: string;
  exit?: ExitRecord | null;
  done?: DoneRecord | null;
  /** Archived record. */
  archived?: boolean;
  /** Open withdrawal request (Active only). */
  withdrawalRequest?: WithdrawalRequest | null;
  /** A menu row, Accept or Reject was picked (the menu has closed). */
  onSelect?: (id: StatusActionId) => void;
  /** Open the menu from the start (stories). The cell keeps its own open state afterwards. */
  defaultOpen?: boolean;
}

/** The Tracker's "Participant status" column cell (prototype `pstTag(r)` in `{k:'pst'}`, v1.1.0): the status tag; pressing it opens the status menu (`pstMenu` → `pstPop`) under it. Shows `Exited · reason`, an archive mark and an amber dot for a withdrawal request. */
export function ParticipantStatusCell({ status = 'Active', program, exit, done, archived, withdrawalRequest, onSelect, defaultOpen = false }: ParticipantStatusCellProps) {
  const wrap = useRef<HTMLSpanElement>(null);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(defaultOpen);
  useEffect(() => { setAnchor(wrap.current?.firstElementChild as HTMLElement | null); }, []);
  return (
    <>
      <span ref={wrap} style={{ display: 'contents' }}>
      <ParticipantStatusTag status={status} program={program} exit={exit} archived={archived} withdrawalRequested={!!withdrawalRequest} open={open}
        onClick={(e) => { e.stopPropagation(); setOpen(!open); }} />
      </span>
      <ParticipantStatusMenu open={open && !!anchor} anchor={anchor} status={status} program={program} exit={exit} done={done} archived={archived} withdrawalRequest={withdrawalRequest}
        onClose={() => setOpen(false)} onSelect={onSelect} />
    </>
  );
}
