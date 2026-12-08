import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Avatar } from '@/components/atoms/Avatar';
import { Button } from '@/components/atoms/Button';
import { IconButton } from '@/components/atoms/IconButton';
import { FollowUpChip } from '@/components/molecules/FollowUpChip';
import type { FollowUpNoteState } from '@/components/molecules/FollowUpChip';
import { NoteRoleBadge } from '@/components/molecules/NoteRoleBadge';
import type { NoteRole } from '@/components/molecules/NoteRoleBadge';

export interface NoteFollowUp {
  /** ISO date `YYYY-MM-DD`. */
  date: string;
  /** Channel (WhatsApp, Call, Email). */
  channel?: string;
  /** State, sets the chip colour. */
  state: FollowUpNoteState;
  /** Done: the chip is replaced by the green "Follow-up done" pill. */
  done?: boolean;
}

export interface NoteCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Author name (avatar, bold name). */
  author: string;
  /** Note text. Line breaks are kept. */
  text: string;
  /** Time text, e.g. "22 Nov". */
  at: string;
  /** `partner` = written by the partner company: shows the Partner badge, has no ⋮ menu (read only). Default `admin`. */
  role?: NoteRole;
  /** System note (no role badge, grey italic text in the row layout, no menu). */
  system?: boolean;
  /** Shows "· edited" after the time. */
  edited?: boolean;
  /** Follow-up scheduled by this note. */
  followUp?: NoteFollowUp;
  /** ⋮ pressed (opens the actions menu). Not shown for partner / system notes. */
  onMenu?: () => void;
  /** "Mark done" pressed. */
  onMarkDone?: () => void;
  /** `card` = Notes tab card (28 px avatar) · `row` = row in the notes popover (24 px avatar, small text). */
  variant?: 'card' | 'row';
  /** Extra content under the text (row layout: the popover's own panels). */
  children?: ReactNode;
}

/** One note: author, role badge, time, ⋮ menu, text and its follow-up (prototype `lpNotes` card and `notePop` row). Partner notes are read only: no menu. */
export function NoteCard({ author, text, at, role = 'admin', system, edited, followUp, onMenu, onMarkDone, variant = 'card', className, children, ...rest }: NoteCardProps) {
  const readOnly = role === 'partner' || !!system;
  if (variant === 'row') {
    return (
      <div className={clsx('nrow relative flex gap-2.5 py-2', className)} {...rest}>
        <Avatar name={author} size={24} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-xs min-w-0">
            <b className="font-medium text-grey-900 truncate min-w-0" data-tip={author}>{author}</b>
            {!system && <NoteRoleBadge role={role} />}
            <span className="text-grey-500 shrink-0 whitespace-nowrap">· {at}{edited ? ' · Edited' : ''}</span>
            {!readOnly && (
              <IconButton variant="ghost" icon="v:kebab" iconSize={14} className="nmore ml-auto !w-6 !h-6 !p-0 rounded-md inline-flex items-center justify-center text-grey-600 hover:bg-primary-100" aria-haspopup="menu" aria-expanded={false} aria-label="Note actions" onClick={onMenu} />
            )}
          </div>
          <div className={clsx('text-sm mt-0.5 np-t', system ? 'text-grey-600 italic' : 'text-grey-900')}>{text}</div>
          {followUp && <div className="mt-1"><FollowUpChip date={followUp.date} channel={followUp.channel} state={followUp.state} /></div>}
          {children}
        </div>
      </div>
    );
  }
  return (
    <div className={clsx('card !rounded-xl p-4 fade-in', className)} {...rest}>
      <div className="flex items-center gap-2 text-sm">
        <Avatar name={author} size={28} />
        <span className="font-medium text-grey-1000">{author}</span>
        {!system && <NoteRoleBadge role={role} />}
        <span className="text-grey-500">·</span>
        <span className="text-grey-600">{at}{edited ? ' · edited' : ''}</span>
        <span className="ml-auto">
          {!readOnly && <IconButton size="32" icon="v:kebab" iconSize={18} aria-haspopup="menu" aria-expanded={false} aria-label="Note actions" onClick={onMenu} />}
        </span>
      </div>
      <p className="text-sm text-grey-900 mt-2 whitespace-pre-line">{text}</p>
      {followUp && (
        <div className="flex items-center gap-2 mt-3">
          {followUp.done ? (
            <span className="pill !h-6 !px-2 !text-[11px] bg-green-100 text-green-700">Follow-up done</span>
          ) : (
            <>
              <FollowUpChip date={followUp.date} channel={followUp.channel} state={followUp.state} />
              <Button variant="white" size="32" iconLeft="v:tickCircle" iconSize={14} onClick={onMarkDone}>Mark done</Button>
            </>
          )}
        </div>
      )}
      {children}
    </div>
  );
}
