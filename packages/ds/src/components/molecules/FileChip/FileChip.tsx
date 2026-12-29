import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

export interface FileChipProps {
  /** Name of the attached file; empty = the upload field. */
  name?: string;
  /** Shown on the right while there is no file. Default "Max size 10 MB". */
  hint?: string;
  /** `accept` of the file input. */
  accept?: string;
  /** Accessible name of the file input. Default "Upload file". */
  label?: string;
  onFile?: (file: File) => void;
  onRemove?: () => void;
  className?: string;
}

/** Upload field with the file in it (prototype `upField`): upload icon, file name + tick and Remove, or the size hint. Fills its container. */
export function FileChip({ name, hint = 'Max size 10 MB', accept, label = 'Upload file', onFile, onRemove, className }: FileChipProps) {
  return (
    <div className={clsx('relative w-full', className)}>
      <label className={clsx('dash h-10 pl-4 flex w-full items-center gap-2 cursor-pointer !text-grey-600 !font-normal min-w-0', name ? 'pr-11' : 'pr-4')} onClick={(e) => e.stopPropagation()}>
        <Icon name="v:upload" size={16} color="var(--c-primary-1000)" />
        <span className={clsx('text-[13px] truncate flex-1 min-w-0', name && 'text-grey-1000')}>{name || 'Upload file'}</span>
        {name ? <Icon name="v:check" size={16} color="var(--c-green-500)" strokeWidth={2} /> : <span className="text-[10px] shrink-0">{hint}</span>}
        <input type="file" className="hidden" accept={accept || undefined} aria-label={label} onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile?.(f); e.target.value = ''; }} />
      </label>
      {name ? (
        <button type="button" className="iconbtn absolute right-1 top-1/2 -translate-y-1/2 !w-8 !h-8 !rounded-lg !border-0 hover:!bg-red-50" aria-label={`Remove ${name}`} data-tip="Remove file" onClick={(e) => { e.stopPropagation(); onRemove?.(); }}>
          <Icon name="v:x" size={16} color="var(--c-red-600)" strokeWidth={2} />
        </button>
      ) : null}
    </div>
  );
}
