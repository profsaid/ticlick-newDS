import { useLayoutEffect, useRef } from 'react';

export interface FitListProps {
  /** The values, shown as `a, b, c` on one line. */
  items: string[];
}

/* All lists of one render are fitted together: every list is reset first (writes), then measured in one pass (one layout), and only the lists that overflow run the prototype's hide-one-at-a-time loop. */
const queue = new Set<HTMLSpanElement>();
const reset = (f: HTMLSpanElement) => {
  const it = [...f.querySelectorAll<HTMLElement>('.fit-i')];
  const n = f.querySelector<HTMLElement>('.fit-n');
  f.classList.remove('one');
  it.forEach((x, i) => { x.style.display = ''; if (x.dataset.t != null) x.textContent = x.dataset.t + (i < it.length - 1 ? ',' : ''); });
  if (n) n.style.display = 'none';
};
const shrink = (f: HTMLSpanElement) => {
  const it = [...f.querySelectorAll<HTMLElement>('.fit-i')];
  const n = f.querySelector<HTMLElement>('.fit-n');
  if (!n) return;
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
const flush = () => {
  const fs = [...queue].filter((f) => f.isConnected);
  queue.clear();
  fs.forEach(reset);
  const over = fs.filter((f) => f.scrollWidth > f.clientWidth + 1);
  over.forEach(shrink);
};
const fit = (f: HTMLSpanElement) => {
  if (!queue.size) queueMicrotask(flush);
  queue.add(f);
};

/** A comma list that always fits its cell: when it is too wide the last items are hidden and a `+n` tag shows instead (prototype `fitList` + `fitLists`). Hover shows the whole list. */
export function FitList({ items }: FitListProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const key = items.join('\u0001');
  useLayoutEffect(() => {
    const f = ref.current;
    if (!f) return undefined;
    fit(f);
    if (typeof ResizeObserver === 'undefined') return undefined;
    let w = -1;
    const ro = new ResizeObserver((es) => {
      const nw = Math.round(es[0].contentRect.width);
      if (w !== -1 && nw !== w) fit(f);
      w = nw;
    });
    ro.observe(f);
    return () => ro.disconnect();
  }, [key]);
  return (
    <span className="fit" title={items.join(', ')} ref={ref}>
      {items.map((x, i) => <span key={x} className="fit-i" data-t={x}>{x}{i < items.length - 1 ? ',' : ''}</span>)}
      <span className="fit-n pill !h-6 !px-2 !text-[11px] bg-primary-100 text-primary-1000" style={{ display: 'none' }} />
    </span>
  );
}
