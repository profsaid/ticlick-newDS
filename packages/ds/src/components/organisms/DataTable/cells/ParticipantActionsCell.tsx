import { useEffect, useRef, useState } from 'react';
import { ParticipantStatusMenu } from '@/components/molecules/ParticipantStatusMenu';
import type { StatusActionId, StatusMenuExtra } from '@/components/molecules/ParticipantStatusMenu';
import type { DoneRecord, ExitRecord, ProgramStatus, WithdrawalRequest } from '@/components/molecules/ParticipantStatusTag/shared';
import { ActionsCell } from './ActionsCell';

export interface ParticipantActionsCellProps {
  /** Status in this program. Default `Active`. */
  status?: ProgramStatus;
  program?: string;
  exit?: ExitRecord | null;
  done?: DoneRecord | null;
  /** Archived record: the menu offers Unarchive instead of Archive. */
  archived?: boolean;
  /** Open withdrawal request (Active only). */
  withdrawalRequest?: WithdrawalRequest | null;
  /** The Documents page adds an Upload button. */
  upload?: boolean;
  /** Exited: the menu offers "Refund". */
  refund?: boolean;
  onPreview?: () => void;
  onUpload?: () => void;
  /** A menu row (Mark as complete, Mark as exit, Move back to active, Archive, Unarchive, Delete) or Accept / Reject was picked. */
  onSelect?: (id: StatusActionId) => void;
  /** Extra rows under the status rows ("Unlock Visa stage"). */
  extra?: StatusMenuExtra[];
  /** Open the ⋮ menu from the start (stories). */
  defaultOpen?: boolean;
}

/** Actions column of the three Participants tables (Tracker, Placements, Documents; prototype `actPax`, v1.1.0): Preview and the ⋮ button (`pstRow`) that opens the row's status menu — the table variant, right-aligned under the button: Active → Mark as complete / Mark as exit · Completed → Move back to active, Archive · Exited → also Delete · Archived → Unarchive (and Delete when Exited). */
export function ParticipantActionsCell({ status = 'Active', program, exit, done, archived, withdrawalRequest, upload, refund, onPreview, onUpload, onSelect, extra, defaultOpen = false }: ParticipantActionsCellProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(defaultOpen);
  useEffect(() => { setAnchor(wrap.current?.querySelector<HTMLElement>('button[aria-haspopup=menu]') ?? null); }, []);
  return (
    <>
      <div ref={wrap} style={{ display: 'contents' }}>
        <ActionsCell variant="preview" upload={upload} onView={onPreview} onUpload={onUpload} moreOpen={open}
          onMore={(a) => { setAnchor(a); setOpen(!open); }} />
      </div>
      <ParticipantStatusMenu open={open && !!anchor} anchor={anchor} table right refund={refund} extra={extra} status={status} program={program} exit={exit} done={done} archived={archived} withdrawalRequest={withdrawalRequest}
        onClose={() => setOpen(false)} onSelect={onSelect} />
    </>
  );
}
