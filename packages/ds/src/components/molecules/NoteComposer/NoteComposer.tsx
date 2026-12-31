import { Select } from '@/components/atoms/Select';
import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Button } from '@/components/atoms/Button';
import { NoteEditor } from '@/components/molecules/NoteEditor';
import type { NoteEditorProps } from '@/components/molecules/NoteEditor';

/** Follow-up channels (prototype `FU_CH`). */
export const FOLLOW_UP_CHANNELS = ['WhatsApp', 'Call', 'Email'];

export interface NoteComposerProps extends Pick<NoteEditorProps, 'value' | 'onInput' | 'askLink'> {
  /** `form` = editor with the "Next follow-up date" and "Channel" fields under it (Add note dialog, `noteComposer`) · `popover` = compact editor with the Save note button and "+ Follow-up" (notes popover). */
  variant?: 'form' | 'popover';
  /** Minimum date of the date field (ISO). */
  minDate?: string;
  /** Popover: follow-up text shown in the blue chip instead of the "+ Follow-up" button, e.g. "Follow-up · Thu 26 Nov · Call". */
  followUpLabel?: string;
  /** Popover: "Save note" pressed. */
  onSave?: () => void;
  /** Popover: "+ Follow-up" pressed (opens the date / channel picker, passed as `children`). */
  onFollowUp?: () => void;
  /** Popover: ✕ on the follow-up chip. */
  onRemoveFollowUp?: () => void;
  /** Popover: the follow-up picker panel under the button. */
  children?: ReactNode;
  /** Form: the Channel select changed. */
  onChannel?: (channel: string) => void;
  className?: string;
}

/** Note composer: rich note editor plus its follow-up controls (prototype `noteComposer` and the composer inside `notePop`). */
export function NoteComposer({ variant = 'form', minDate, followUpLabel, onSave, onFollowUp, onRemoveFollowUp, value, onInput, askLink, onChannel, children, className }: NoteComposerProps) {
  if (variant === 'popover') {
    return (
      <div className={className}>
        <NoteEditor compact label="Write a note" placeholder="Write a note… (⌘↵ to save)" value={value} onInput={onInput} askLink={askLink} />
        <Button size="40" className="w-full justify-center whitespace-nowrap mt-2" onClick={onSave}>{followUpLabel ? 'Save note + follow-up' : 'Save note'}</Button>
        {followUpLabel ? (
          <div className="np-fusel mt-2 h-9 w-full rounded-lg bg-primary-100 text-primary-1000 text-sm px-3 flex items-center gap-1.5">
            <Icon name="v:calendar" size={14} />
            <button type="button" className="flex-1 text-left truncate" aria-expanded={false} aria-label="Change follow-up" onClick={onFollowUp}>{followUpLabel}</button>
            <button type="button" className="inline-flex w-6 h-6 items-center justify-center rounded-md hover:bg-white" aria-label="Remove follow-up" onClick={onRemoveFollowUp}><Icon name="p:x" size={12} /></button>
          </div>
        ) : (
          <button type="button" className="mt-2 h-9 w-full rounded-lg border border-dashed border-primary-300 text-sm text-primary-1000 hover:bg-primary-50" aria-expanded={false} onClick={onFollowUp}>+ Follow-up</button>
        )}
        {children}
      </div>
    );
  }
  return (
    <div className={className}>
      <NoteEditor value={value} onInput={onInput} askLink={askLink} />
      <div className={clsx('grid grid-cols-2 gap-2 mt-2')}>
        <label className="text-[11px] text-grey-600">Next follow-up date<input type="date" min={minDate} className="inp !h-9 !text-sm mt-1" /></label>
        <label className="text-[11px] text-grey-600">Channel
          <Select className="inp !h-9 !text-sm !py-0 mt-1" aria-label="Channel" onChange={onChannel} options={[{ value: '', label: 'Select' }, ...FOLLOW_UP_CHANNELS.map((c) => ({ value: c, label: c }))]} />
        </label>
      </div>
    </div>
  );
}
