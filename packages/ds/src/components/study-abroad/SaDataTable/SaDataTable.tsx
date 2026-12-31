import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { Button } from '@/components/atoms/Button';
import { SaCheckbox as Checkbox } from '../_shared/SaCheckbox';
import { SaIcon } from '../_shared/SaIcon';
import { SaSelect, type SaSelectOption } from '../SaSelect';
import { useOutside } from '../_shared/useOutside';
import '../_shared/sa-base.css';
import '../_shared/sa-app.css';

export interface SaColumn<R> {
  /** Key of the column; also the key used for sorting and `initialSort`. */
  key: string;
  /** Header text. */
  label: string;
  /** Width in px. */
  width?: number;
  /** Text of the cell, used for search, sorting and the cell tooltip. Default: `row[key]`. */
  text?: (row: R) => string;
  /** Sort value (a number sorts numerically). Default: the text. */
  sort?: (row: R) => number | string;
  /** Custom cell content. */
  render?: (row: R) => ReactNode;
  /** `false` draws the header without a sort button (the Actions column). */
  sortable?: boolean;
}

export interface SaFilter<R> {
  key: string;
  label: string;
  options: (string | SaSelectOption)[];
  /** Value of the row that is compared with the chosen option. */
  get: (row: R) => string;
}

export interface SaDataTableProps<R> {
  columns: SaColumn<R>[];
  rows: R[];
  /** Unique key of a row. Default `row.id`. */
  rowKey?: (row: R) => string;
  /** Row click / Enter. */
  onRowClick?: (row: R) => void;
  /** Buttons at the right end of the toolbar. */
  toolbarRight?: ReactNode;
  /** Actions drawn in the bulk bar while rows are ticked: receives the ticked keys and a function that clears the selection. */
  bulk?: (selected: string[], clear: () => void) => ReactNode;
  /** Shown under the (empty) header when there are no rows at all. */
  empty?: ReactNode;
  /** Column filters shown in the Filter popover. */
  filters?: SaFilter<R>[];
  /** Minimum width of the table in px. */
  minWidth?: number;
  searchPlaceholder?: string;
  initialSort?: { key: string; dir: 'asc' | 'desc' };
  /** Page sizes of the "Rows" select. */
  pageSizes?: number[];
}

const asKey = (r: unknown) => String((r as { id: string }).id);
const label = (o: string | SaSelectOption) => (typeof o === 'object' ? o : { value: o, label: o });

/** Table of the Study Abroad app (`DataTable`): search, column filters, sortable headers, row selection with a bulk bar, and pagination. */
export function SaDataTable<R>({ columns, rows, rowKey = asKey, onRowClick, toolbarRight, bulk, empty, filters = [], minWidth = 1100, searchPlaceholder = 'Search here', initialSort, pageSizes = [10, 25, 50] }: SaDataTableProps<R>) {
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<{ key: string | null; dir: 'asc' | 'desc' | null }>(initialSort ?? { key: null, dir: null });
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(pageSizes[0]);
  const [sel, setSel] = useState<string[]>([]);
  const [fv, setFv] = useState<Record<string, string>>({});
  const [fOpen, setFOpen] = useState(false);
  const fRef = useRef<HTMLDivElement>(null);
  useOutside(fRef, () => setFOpen(false), fOpen);
  const text = (c: SaColumn<R>, r: R) => String(c.text ? c.text(r) : (r as Record<string, unknown>)[c.key] == null ? '' : (r as Record<string, unknown>)[c.key]);
  const list = useMemo(() => {
    let l = rows.filter((r) => {
      if (q) { const s = q.toLowerCase(); if (!columns.some((c) => text(c, r).toLowerCase().includes(s))) return false; }
      return filters.every((f) => !fv[f.key] || f.get(r) === fv[f.key]);
    });
    if (sort.key) {
      const c = columns.find((x) => x.key === sort.key);
      if (c) {
        const val = (r: R) => (c.sort ? c.sort(r) : text(c, r));
        l = l.slice().sort((a, b) => {
          const x = val(a), y = val(b);
          const d = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
          return sort.dir === 'desc' ? -d : d;
        });
      }
    }
    return l;
    // `text` only reads its arguments.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, q, fv, sort, columns, filters]);
  const pages = Math.max(1, Math.ceil(list.length / size));
  const pg = Math.min(page, pages);
  const slice = list.slice((pg - 1) * size, pg * size);
  const keys = list.map(rowKey);
  const selIn = sel.filter((k) => keys.includes(k));
  useEffect(() => { setPage(1); }, [q, size, fv]);
  useEffect(() => { const all = rows.map(rowKey); if (sel.some((k) => !all.includes(k))) setSel(sel.filter((k) => all.includes(k))); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows]);
  const allOn = keys.length > 0 && selIn.length === keys.length;
  const toggleSort = (k: string) => setSort((s) => (s.key !== k ? { key: k, dir: 'asc' } : s.dir === 'asc' ? { key: k, dir: 'desc' } : { key: null, dir: null }));
  const activeF = filters.filter((f) => fv[f.key]);
  const nums: (number | '…')[] = [];
  for (let i = 1; i <= pages; i++) { if (i === 1 || i === pages || Math.abs(i - pg) <= 1) nums.push(i); else if (nums[nums.length - 1] !== '…') nums.push('…'); }
  return (
    <div className="sa-root sa-tbl">
      <div className="tbar2">
        <div className="row g12 f1 wrap">
          <div className="sgrp">
            <label className="si">
              <SaIcon name="Search" size={16} color="var(--c-grey-800)" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={searchPlaceholder} aria-label="Search table" />
              {q && <button type="button" className="clr" aria-label="Clear search" onClick={() => setQ('')}><SaIcon name="outline/close-circle" size={18} color="var(--c-grey-600)" /></button>}
            </label>
            {filters.length > 0 && (
              <div className="dd" ref={fRef}>
                <button type="button" className={clsx('fb', activeF.length > 0 && 'on')} aria-expanded={fOpen} onClick={() => setFOpen((o) => !o)}>
                  <SaIcon name="twotone/filter-search" size={24} color="var(--c-grey-800)" />Filter{activeF.length > 0 && <span className="badge-n p">{activeF.length}</span>}
                </button>
                {fOpen && (
                  <div className="menu fpop" style={{ width: 300 }}>
                    <div className="col g12" style={{ padding: 16 }}>
                      {filters.map((f) => (
                        <SaSelect key={f.key} label={f.label} value={fv[f.key] || ''} options={[{ value: '', label: 'All' }, ...f.options.map(label)]} onChange={(v) => setFv({ ...fv, [f.key]: v })} />
                      ))}
                      <div className="row jsb"><button type="button" className="link" onClick={() => setFv({})}>Reset</button><Button size="40" onClick={() => setFOpen(false)}>Done</Button></div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          {selIn.length > 0 && (
            <div className="bulk" role="region" aria-label="Bulk actions">
              <span className="cnt8"><button type="button" onClick={() => setSel([])} aria-label="Clear selection"><SaIcon name="outline/close-circle" size={24} color="var(--c-grey-600)" /></button><span className="badge-n">{selIn.length}</span>Selected</span>
              {bulk?.(selIn, () => setSel([]))}
            </div>
          )}
          {activeF.map((f) => (
            <span key={f.key} className="fchip">{f.label}: {f.options.map(label).find((o) => o.value === fv[f.key])?.label}
              <button type="button" aria-label={'Remove ' + f.label + ' filter'} onClick={() => setFv({ ...fv, [f.key]: '' })}><SaIcon name="outline/close-circle" size={16} /></button>
            </span>
          ))}
        </div>
        <div className="row g12 je wrap">{toolbarRight}</div>
      </div>
      {rows.length === 0 && empty ? (
        <>
          <div className="tscroll">
            <table className="dt" style={{ minWidth }}>
              <thead><tr><th className="w40"><Checkbox disabled aria-label="Select all" /></th>{columns.map((c) => <th key={c.key} style={c.width ? { width: c.width } : undefined}><span className="h">{c.label}</span></th>)}</tr></thead>
            </table>
          </div>
          {empty}
        </>
      ) : (
        <>
          <div className="tscroll">
            <table className="dt" style={{ minWidth }}>
              <thead>
                <tr>
                  <th className="w40"><Checkbox checked={allOn} indeterminate={selIn.length > 0 && !allOn} onChange={(e) => setSel(e.target.checked ? Array.from(new Set([...sel, ...keys])) : sel.filter((k) => !keys.includes(k)))} aria-label="Select all rows" /></th>
                  {columns.map((c) => {
                    const on = sort.key === c.key;
                    return (
                      <th key={c.key} className={on ? sort.dir ?? '' : ''} style={c.width ? { width: c.width } : undefined} aria-sort={on ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}>
                        {c.sortable === false ? c.label : <button type="button" className="h" onClick={() => toggleSort(c.key)} title={'Sort by ' + c.label}><span className="ell">{c.label}</span><SaIcon name="sort" size={12} className="so" /></button>}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {slice.map((r) => {
                  const k = rowKey(r), on = sel.includes(k);
                  return (
                    <tr key={k} className={on ? 'sel' : ''} onClick={() => onRowClick?.(r)} tabIndex={onRowClick ? 0 : undefined} onKeyDown={(e) => { if (e.key === 'Enter' && onRowClick && e.target === e.currentTarget) onRowClick(r); }}>
                      <td className="w40" onClick={(e) => e.stopPropagation()}><Checkbox checked={on} onChange={() => setSel(on ? sel.filter((x) => x !== k) : [...sel, k])} aria-label="Select row" /></td>
                      {columns.map((c) => <td key={c.key} title={c.render ? undefined : text(c, r)}>{c.render ? c.render(r) : text(c, r)}</td>)}
                    </tr>
                  );
                })}
                {!slice.length && <tr><td colSpan={columns.length + 1} className="nores">No rows match your search{activeF.length ? ' and filters' : ''}.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="pager">
            <span className="row g12 wrap">
              <span className="tnum">Showing {list.length ? (pg - 1) * size + 1 : 0}–{Math.min(pg * size, list.length)} of {list.length}</span>
              <label className="row g6">Rows<select className="psel" value={size} onChange={(e) => setSize(+e.target.value)}>{pageSizes.map((s) => <option key={s} value={s}>{s}</option>)}</select></label>
            </span>
            <nav className="pg" aria-label="Pagination">
              <button type="button" aria-label="Previous page" disabled={pg <= 1} onClick={() => setPage(pg - 1)}><SaIcon name="outline/arrow-left" size={16} /></button>
              {nums.map((n, i) => n === '…' ? <span key={'e' + i} className="pgel">…</span> : <button type="button" key={n} className={clsx('tnum', n === pg && 'on')} aria-current={n === pg ? 'page' : undefined} onClick={() => setPage(n)}>{n}</button>)}
              <button type="button" aria-label="Next page" disabled={pg >= pages} onClick={() => setPage(pg + 1)}><SaIcon name="outline/arrow-right" size={16} /></button>
            </nav>
          </div>
        </>
      )}
    </div>
  );
}
