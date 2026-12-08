import { useRef, useState } from 'react';
import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';

/** Page sizes of the "per page" menu (prototype `pgSize`). */
export const PAGE_SIZES = [10, 25, 50, 100, 200, 500];

export interface PagerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Total rows. `0` renders nothing (as the prototype does). */
  total: number;
  /** Current page (1-based). Controlled; omit for an uncontrolled pager starting on page 1. */
  page?: number;
  /** Rows per page. Controlled; omit for uncontrolled (25). */
  pageSize?: number;
  /** Sizes offered by the "per page" menu. */
  pageSizes?: number[];
  /** Page changed (number buttons, ends, Go to page). */
  onPageChange?: (page: number) => void;
  /** Page size picked; the page goes back to 1. */
  onPageSizeChange?: (size: number) => void;
  /** Shows the "Go to page" field (the prototype shows it when the table has a key and more than one page). Default `true`. */
  goTo?: boolean;
}

/** Page numbers with ellipsis: first, last and the neighbours of the current page (prototype `pager`). */
export function pageNumbers(pages: number, p: number): (number | '…')[] {
  const nums: (number | '…')[] = [];
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - p) <= 1) nums.push(i);
    else if (nums[nums.length - 1] !== '…') nums.push('…');
  }
  return nums;
}

/** Table footer pager (frozen v1.0.0): range, rows per page menu, Go to page, numbered buttons with ellipsis, disabled ends. */
export function Pager({ total, page, pageSize, pageSizes = PAGE_SIZES, onPageChange, onPageSizeChange, goTo = true, className, ...rest }: PagerProps) {
  const [pg, setPg] = useState(1);
  const [ps, setPs] = useState(25);
  const [menu, setMenu] = useState(false);
  const sizeBtn = useRef<HTMLButtonElement>(null);
  if (!total) return null;
  const size = pageSize ?? ps;
  const pages = Math.max(1, Math.ceil(total / size));
  const p = Math.min(pages, page ?? pg);
  const a = (p - 1) * size + 1;
  const b = Math.min(total, p * size);
  const go = (to: number) => { setPg(to); onPageChange?.(to); };
  const btn = (lbl: number | '‹' | '›', to: number, dis: boolean, on?: boolean) => (
    <button
      key={`${lbl}`}
      type="button"
      className={clsx('w-10 h-10 inline-flex items-center justify-center border-l first:border-l-0 border-primary-200', on ? 'bg-primary-100 text-grey-1000 font-medium' : 'text-grey-600 hover:bg-primary-50', dis && 'opacity-40 cursor-not-allowed')}
      disabled={dis}
      onClick={!dis && !on ? () => go(to) : undefined}
      aria-label={typeof lbl === 'number' ? `Page ${lbl}` : lbl === '‹' ? 'Previous page' : 'Next page'}
    >
      {lbl === '‹' ? <Icon name="v:chevL" size={16} /> : lbl === '›' ? <Icon name="v:chevR" size={16} /> : lbl}
    </button>
  );
  const jump = (v: string, el: HTMLInputElement) => {
    const n = Math.round(+v);
    if (!n) { el.value = ''; return; }
    const to = Math.min(pages, Math.max(1, n));
    go(to);
    el.value = String(to);
  };
  return (
    <div data-v1="" className={clsx('pgr px-4 py-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-grey-600 border-t border-primary-100', className)} {...rest}>
      <span>Showing <b className="text-grey-900 font-medium">{a}-{b}</b> of <b className="text-grey-900 font-medium">{total}</b></span>
      <button ref={sizeBtn} type="button" className="h-10 px-3 rounded-xl border border-primary-200 bg-white inline-flex items-center gap-2 hover:bg-primary-50" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
        {size} per page <Icon name="v:chevD" size={16} />
      </button>
      {menu && (
        <DropdownMenu
          data-v1=""
          anchor={sizeBtn.current}
          items={pageSizes.map((n) => `${n} per page`)}
          current={`${size} per page`}
          onClose={() => setMenu(false)}
          onPick={(v) => { const n = parseInt(v, 10); setPs(n); go(1); onPageSizeChange?.(n); }}
        />
      )}
      <div className="ml-auto flex items-center gap-3">
        {goTo && pages > 1 && (
          <label className="inline-flex items-center gap-2 text-sm text-grey-600">
            Go to page
            <input
              type="number" min={1} max={pages} inputMode="numeric"
              className="w-16 h-10 rounded-xl border border-primary-200 bg-white px-2 text-center text-sm text-grey-900 focus:border-primary-1000 focus:ring-0"
              aria-label="Go to page" placeholder={String(p)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); jump(e.currentTarget.value, e.currentTarget); } }}
              onChange={(e) => { if (e.target.value && document.activeElement !== e.target) jump(e.target.value, e.target); }}
            />
          </label>
        )}
        <div className="flex items-center rounded-xl border border-primary-200 overflow-hidden bg-white">
          {btn('‹', p - 1, p <= 1)}
          {pageNumbers(pages, p).map((i, k) => (i === '…' ? <span key={`e${k}`} className="w-10 h-10 inline-flex items-center justify-center border-l border-primary-200">…</span> : btn(i, i, false, i === p)))}
          {btn('›', p + 1, p >= pages)}
        </div>
      </div>
    </div>
  );
}
