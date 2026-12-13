import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

export interface SortableListItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect' | 'children'> {
  /** Item name. */
  label: string;
  /** Row of the list the panel shows (stage, section …); kept as `data-drag`. */
  kind?: string;
  /** Position in the list (`data-idx`). */
  index?: number;
  /** Selected: orange border and ring. */
  selected?: boolean;
  /** Being dragged: faded, as the prototype's `.dragging`. */
  dragging?: boolean;
  /** Name can be renamed by double-click (the sections list). */
  renamable?: boolean;
  /** Small tag after the name (e.g. `Core`, `Optional`). `Core` is grey, others orange. */
  badge?: string;
  /** Second tag, orange, truncated at 130 px (the stage a section appears at). */
  stageTag?: string;
  /** Accessible name of the delete button. */
  deleteLabel?: string;
  /** Extra content after the tags, before the delete button. */
  children?: ReactNode;
  /** Row pressed. */
  onSelect?: () => void;
  /** Trash pressed. */
  onDelete?: () => void;
  /** `renamable`: a new name was committed after a double-click edit (Enter or blur; Esc cancels). */
  onRename?: (name: string) => void;
}

/** One draggable row of a builder panel list (prototype `sortableList`): grab handle, name, optional tags and a delete button. */
export function SortableListItem({ label, kind = 'item', index = 0, selected, dragging, badge, stageTag, renamable, deleteLabel = 'Delete', children, onSelect, onDelete, onRename, className, ...rest }: SortableListItemProps) {
  const [editing, setEditing] = useState(false);
  const nameRef = useRef<HTMLSpanElement>(null);
  const cancelled = useRef(false);
  useEffect(() => {
    const el = nameRef.current;
    if (!editing || !el) return;
    el.textContent = label;
    el.focus();
    const r = document.createRange();
    r.selectNodeContents(el);
    const s = window.getSelection();
    s?.removeAllRanges();
    s?.addRange(r);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing]);
  const finish = () => {
    const el = nameRef.current;
    const n = (el?.textContent ?? '').trim();
    setEditing(false);
    if (cancelled.current) { cancelled.current = false; return; }
    if (n && n !== label) onRename?.(n);
  };
  return (
    <div className={clsx('flex items-center gap-1', dragging && 'dragging', className)} draggable data-drag={kind} data-idx={index} {...rest}>
      <span className="cursor-grab shrink-0"><Icon name="v:drag" size={16} color="var(--c-primary-300)" /></span>
      <div
        className={clsx('flex-1 h-11 rounded-xl border bg-white flex items-center px-3 text-sm text-grey-800 cursor-pointer transition', selected ? 'border-secondary-1000 ring-1 ring-secondary-1000/20' : 'border-primary-200 hover:bg-primary-50')}
        onClick={onSelect}
      >
        <span
          key={editing ? 'edit' : 'view'}
          ref={nameRef}
          className={clsx('flex-1 truncate', renamable && 'outline-none rounded px-1 -mx-1', editing && 'bg-primary-50')}
          title={renamable ? 'Double-click to rename' : undefined}
          contentEditable={editing || undefined}
          suppressContentEditableWarning
          spellCheck={false}
          onDoubleClick={renamable && onRename ? (e) => { e.stopPropagation(); setEditing(true); } : undefined}
          onClick={editing ? (e) => e.stopPropagation() : undefined}
          onBlur={editing ? finish : undefined}
          onKeyDown={editing ? (e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); } else if (e.key === 'Escape') { cancelled.current = true; e.currentTarget.blur(); } } : undefined}
        >{editing ? null : label}</span>
        {badge && <span className={clsx('pill !h-6 !px-2 !text-[11px] mr-2', badge === 'Core' ? 'bg-grey-100 text-grey-700' : 'bg-secondary-100 text-secondary-1100')}>{badge}</span>}
        {stageTag && <span className="pill !h-6 !px-2 !text-[11px] bg-secondary-100 text-secondary-1100 mr-2 max-w-[130px] truncate" title={`Appears at ${stageTag}`}>{stageTag}</span>}
        {children}
        <button type="button" className="p-1 rounded hover:bg-red-100" aria-label={deleteLabel} onClick={(e) => { e.stopPropagation(); onDelete?.(); }}><Icon name="v:trash" size={18} color="var(--c-grey-800)" /></button>
      </div>
    </div>
  );
}
