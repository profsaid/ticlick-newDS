import { useLayoutEffect, useRef } from 'react';

export interface FitListProps {
  /** The values, shown as `a, b, c` on one line. */
  items: string[];
}

/** A comma list that always fits its cell: when it is too wide the last items are hidden and a `+n` tag shows instead (prototype `fitList` + `fitLists`). Hover shows the whole list. */
export function FitList({ items }: FitListProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const run = () => {
    const f = ref.current;
    if (!f) return;
    const it = [...f.querySelectorAll<HTMLElement>('.fit-i')];
    const n = f.querySelector<HTMLElement>('.fit-n');
    if (!n) return;
    f.classList.remove('one');
    it.forEach((x, i) => { x.style.display = ''; if (x.dataset.t != null) x.textContent = x.dataset.t + (i < it.length - 1 ? ',' : ''); });
    n.style.display = 'none';
    if (f.scrollWidth <= f.clientWidth + 1) return;
    n.style.display = 'inline-flex';
    let h = 0;
    for (let i = it.length - 1; i > 0 && f.scrollWidth > f.clientWidth + 1; i--) {
      it[i].style.display = 'none';
      h++;
      n.textContent = `+${h}`;
      if (it[i - 1].dataset.t != null) it[i - 1].textContent = it[i - 1].dataset.t as string;
    }
    if (f.scrollWidth > f.clientWidth + 1) f.classList.add('one');
  };
  useLayoutEffect(() => {
    run();
    const f = ref.current;
    if (!f || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(run);
    ro.observe(f);
    return () => ro.disconnect();
  });
  return (
    <span className="fit" title={items.join(', ')} ref={ref}>
      {items.map((x, i) => <span key={x} className="fit-i" data-t={x}>{x}{i < items.length - 1 ? ',' : ''}</span>)}
      <span className="fit-n pill !h-6 !px-2 !text-[11px] bg-primary-100 text-primary-1000" style={{ display: 'none' }} />
    </span>
  );
}
