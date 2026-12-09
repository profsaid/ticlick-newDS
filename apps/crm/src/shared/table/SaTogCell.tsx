import { IconButton } from '@/components/atoms/IconButton';
import { useSubRows } from './SaSubRows';
import type { CellDesc } from './cells';

/** "N applications" cell of SA Applications (`saTog`): the chevron opens the student's school applications under the row. */
export function SaTogCell({ c }: { c: CellDesc }) {
  const ctx = useSubRows();
  const open = !!ctx && !!c.rid && ctx.open.has(c.rid);
  return (
    <span className="inline-flex items-center gap-2 min-w-0">
      <IconButton icon="v:chevR" iconSize={16} aria-label={c.name} aria-expanded={open} size="32" radius="lg" className="shrink-0" style={{ transition: 'transform 150ms', transform: open ? 'rotate(90deg)' : undefined }}
        onClick={(e: { stopPropagation: () => void }) => { e.stopPropagation(); if (c.rid) ctx?.toggle(c.rid); }} />
      <div className="leading-tight min-w-0"><span className="cell text-grey-900">{c.a}</span><span className={c.cb}>{c.b}</span></div>
    </span>
  );
}
