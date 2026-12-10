import { useRef, useState, type CSSProperties } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { KANBAN_STAGE_COLORS, KanbanCard, type KanbanCardProps } from '@/components/molecules/KanbanCard';

export interface KanbanColumn {
  /** Stage name (column title). */
  stage: string;
  /** Cards shown in this column (first `pageSize`; the rest sit behind "Show more"). */
  cards: KanbanCardProps[];
  /** Column is minimised to a 48 px vertical tab. */
  minimised?: boolean;
  /** Column width in px (resizable in the prototype). Default 300. */
  width?: number;
  /** Cards shown before "Show more". Default 25. */
  pageSize?: number;
  /** Dot colour. Default: the stage colour. */
  color?: string;
}

/** The column kebab menu rows (`kbColMenu`). */
export const KANBAN_COLUMN_MENU = ['Collapse column', 'Width: Compact', 'Width: Default', 'Width: Wide', 'Sort by name', 'Sort by progress', 'Sort by date reached', 'Default order'] as const;
export type KanbanColumnAction = (typeof KANBAN_COLUMN_MENU)[number];

export interface KanbanBoardProps {
  /** A card's "Move to" menu row picked (the board draws the menu: every stage but the card's own). */
  onMoveCard?: (stage: string, code: string, to: string) => void;
  /** A card's Assign button pressed (the caller draws the picker, e.g. `PickerPopover`, under `anchor`). */
  onAssignCard?: (stage: string, code: string, anchor: HTMLElement) => void;
  /** A column's width changed by dragging its right edge (220–520 px), or `null` after a double-click (back to the default). */
  onResizeColumn?: (stage: string, width: number | null) => void;
  /** A row of the column kebab menu picked (the board draws the menu itself). */
  onColumnAction?: (stage: string, action: KanbanColumnAction) => void;
  /** Columns in order (prototype: Profile, Ticket, Interview, Visa, Travel). */
  columns: KanbanColumn[];
  /** Column kebab pressed. */
  onColumnMenu?: (stage: string) => void;
  /** Minimised column pressed (expand). */
  onExpand?: (stage: string) => void;
  /** "Show more" pressed. */
  onShowMore?: (stage: string) => void;
  /** Card pressed (open profile). */
  onOpenCard?: (stage: string, code: string) => void;
  className?: string;
  style?: CSSProperties;
}

/** Kanban board of the CE Tracker (`kbBoard`, `.kb-col`; v1.1.0: pass Active participants only — `pstOf(r)==='Active'`): one column per stage with count, "ready to move" line, cards (KanbanCard) and Show more. */
export function KanbanBoard({ columns, onColumnMenu, onColumnAction, onMoveCard, onAssignCard, onResizeColumn, onExpand, onShowMore, onOpenCard, className, style }: KanbanBoardProps) {
  const drag = useRef<string | null>(null) /* code of the card being dragged (prototype `kid`) */;
  const [over, setOver] = useState<string | null>(null);
  const startResize = (e: React.MouseEvent<HTMLElement>, stage: string) => {
    e.preventDefault(); e.stopPropagation();
    const col = e.currentTarget.closest('.kb-col') as HTMLElement, x0 = e.clientX, w0 = col.getBoundingClientRect().width;
    let nw = 0;
    e.currentTarget.classList.add('on'); document.body.classList.add('col-resizing');
    const h = e.currentTarget;
    const move = (m: MouseEvent) => { nw = Math.max(220, Math.min(520, Math.round(w0 + m.clientX - x0))); col.style.width = `${nw}px`; };
    const up = () => { document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); h.classList.remove('on'); document.body.classList.remove('col-resizing'); if (nw) onResizeColumn?.(stage, nw); };
    document.addEventListener('mousemove', move); document.addEventListener('mouseup', up);
  };
  const [move, setMove] = useState<{ stage: string; code: string; anchor: HTMLElement } | null>(null);
  const [menu, setMenu] = useState<{ stage: string; anchor: HTMLElement } | null>(null);
  return (
    <div className={clsx('kb-board', className)} role="list" aria-label="Stages" style={style}>
      {columns.map((col) => {
        const { stage, cards } = col;
        const c = col.color ?? KANBAN_STAGE_COLORS[stage];
        if (col.minimised) {
          return (
            <section key={stage} className="kb-col kb-min" data-kbcol={stage} role="listitem">
              <button type="button" className="kb-min-btn" aria-label={`Expand ${stage}`} title={`Expand ${stage}`} onClick={() => onExpand?.(stage)}>
                <span className="w-2 h-2 rounded-full" style={{ background: c }} />
                <span className="kb-vt">{stage}</span>
                <span className="text-xs text-grey-500">{cards.length}</span>
              </button>
            </section>
          );
        }
        const n = col.pageSize ?? 25;
        const rdy = stage === 'Travel' ? 0 : cards.filter((k) => k.ready ?? k.done >= k.steps.length).length;
        return (
          <section key={stage} className={clsx('kb-col', over === stage && 'drop')} data-kbcol={stage} style={{ width: col.width ?? 300 }} role="listitem" aria-label={`${stage}, ${cards.length} participants`}
            onDragOver={(e) => { if (!drag.current) return; e.preventDefault(); if (over !== stage) setOver(stage); }}
            onDrop={(e) => { if (!drag.current) return; e.preventDefault(); const code = drag.current, from = columns.find((c) => c.cards.some((k) => k.code === code))?.stage; drag.current = null; setOver(null); if (from && from !== stage) onMoveCard?.(from, code, stage); }}>
            <span onMouseDown={(e) => startResize(e, stage)} onDoubleClick={() => onResizeColumn?.(stage, null)} onDragStart={(e) => e.preventDefault()} className="kb-rz" role="separator" aria-label={`Resize ${stage} column`} title="Drag to resize · double-click to reset" />
            <header className="kb-head">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: c }} />
                <span className="text-sm font-semibold text-grey-1000">{stage}</span>
                <span className="h-5 min-w-[22px] px-1.5 rounded-full bg-white border border-primary-200 text-[11px] font-medium text-grey-700 inline-flex items-center justify-center">{cards.length}</span>
              </div>
              <button type="button" className="w-7 h-7 rounded-md inline-flex items-center justify-center text-grey-600 hover:bg-white" aria-haspopup="menu" aria-expanded="false" aria-label={`${stage} options`} onClick={(e) => { onColumnMenu?.(stage); setMenu({ stage, anchor: e.currentTarget }); }}>
                <Icon name="v:kebab" size={14} />
              </button>
            </header>
            <div className={clsx('kb-sub', rdy ? 'text-green-700' : 'text-grey-500')}>
              {rdy ? (
                <>
                  <Icon name="v:tickCircle" size={13} color="var(--c-green-500)" />
                  {rdy} ready to move
                </>
              ) : cards.length ? 'In progress' : ' '}
            </div>
            <div className="kb-list">
              {cards.length ? (
                cards.slice(0, n).map((k) => <KanbanCard key={k.code} {...k} onDragStart={(e) => { drag.current = k.code; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', k.code); } catch { /* ignore */ } e.currentTarget.classList.add('dragging'); }} onDragEnd={(e) => { drag.current = null; setOver(null); e.currentTarget.classList.remove('dragging'); }} onAssign={onAssignCard ? (a) => onAssignCard(stage, k.code, a) : k.onAssign} onOpen={() => onOpenCard?.(stage, k.code)} onMove={onMoveCard ? (anchor) => setMove({ stage, code: k.code, anchor }) : k.onMove} />)
              ) : (
                <div className="kb-empty">
                  <Icon name="vx:profile-2user" size={22} color="var(--c-primary-400)" />
                  <span>No participants in {stage}</span>
                </div>
              )}
              {cards.length > n && (
                <button type="button" className="kb-more" onClick={() => onShowMore?.(stage)}>Show {Math.min(25, cards.length - n)} more · {cards.length - n} left</button>
              )}
            </div>
          </section>
        );
      })}
      {move ? <DropdownMenu anchor={move.anchor} items={columns.map((c) => c.stage).filter((x) => x !== move.stage)} onClose={() => setMove(null)} onPick={(to) => onMoveCard?.(move.stage, move.code, to)} /> : null}
      {menu ? <DropdownMenu anchor={menu.anchor} items={[...KANBAN_COLUMN_MENU]} onClose={() => setMenu(null)} onPick={(a) => onColumnAction?.(menu.stage, a as KanbanColumnAction)} /> : null}
    </div>
  );
}
