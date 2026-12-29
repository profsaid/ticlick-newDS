import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { citiesOf, COUNTRY_LIST, CountryFlag, countrySummary, geoSum, REGIONS } from '@/utils/geo';

/** A picked city with the country it belongs to. */
export type CitySel = [country: string, city: string];

export interface GeoSelectProps {
  /** `country` = countries grouped by region (+ Worldwide); `city` = cities grouped by the chosen countries. */
  kind: 'country' | 'city';
  countries: string[];
  citySel: CitySel[];
  error?: string;
  onChange?: (countries: string[], citySel: CitySel[]) => void;
}

const Ck = ({ checked, mixed, disabled, label, onChange }: { checked: boolean; mixed?: boolean; disabled?: boolean; label?: string; onChange: () => void }) => {
  const ref = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => { if (ref.current) ref.current.indeterminate = !!mixed; }, [mixed, checked]);
  return <input ref={ref} type="checkbox" className="ck" checked={checked} disabled={disabled} aria-label={label} onChange={onChange} />;
};

/** Multi-select of countries or cities (prototype `geoField` / `geoMultiOpen`): the field and its popover with search, groups that pick all, Clear and Done. */
export function GeoSelect({ kind, countries, citySel, error, onChange }: GeoSelectProps) {
  const btn = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const shown = kind === 'country' ? countrySummary(countries) : citySel.map((x) => x[1]);
  const dis = kind === 'city' && !countries.length;
  const ph = kind === 'country' ? 'Select countries' : dis ? 'Select a country first' : 'Select cities';
  const tip = shown.length ? (kind === 'country' && shown[0] === 'Worldwide' ? 'All countries' : (kind === 'country' ? countries : shown).join(', ')) : undefined;
  return (
    <>
      <button ref={btn} type="button" className={clsx('sel-btn', error && 'err', dis && 'opacity-50 cursor-not-allowed')} disabled={dis} data-kind={kind} aria-haspopup="dialog" aria-expanded={open} data-tip={tip} onClick={() => setOpen((v) => !v)}>
        <span className={clsx('flex-1 min-w-0 flex items-center gap-2', !shown.length && 'ph')}>
          {kind === 'country' && countries.length === 1 ? <CountryFlag name={countries[0]} /> : null}
          <span className="truncate">{geoSum(shown) || ph}</span>
        </span>
        {shown.length > 0 ? <span className="pill !h-5 !px-2 !text-[11px] bg-primary-100 text-primary-1000 shrink-0">{kind === 'country' ? countries.length : shown.length}</span> : null}
        <Icon name="v:chevD" size={16} color="var(--c-grey-800)" />
      </button>
      {error ? <div className="text-xs text-red-600 mt-1.5 flex items-center gap-1"><Icon name="v:info" size={14} color="var(--c-red-600)" />{error}</div> : null}
      {open && btn.current ? <GeoPop anchor={btn.current} kind={kind} countries={countries} citySel={citySel} onChange={onChange} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

function GeoPop({ anchor, kind, countries, citySel, onChange, onClose }: GeoSelectProps & { anchor: HTMLElement; onClose: () => void }) {
  const P = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(() => new Set(kind === 'city' && countries.length <= 2 ? countries : []));
  const [style, setStyle] = useState<CSSProperties>({});
  const width = useRef(Math.max(anchor.getBoundingClientRect().width, 340));
  useLayoutEffect(() => {
    const place = () => {
      if (!anchor.isConnected) { onClose(); return; }
      const r = anchor.getBoundingClientRect();
      const below = innerHeight - r.bottom - 16, up = below < 360 && r.top > below, w = width.current;
      setStyle({ width: w, left: Math.min(r.left, innerWidth - w - 8), ...(up ? { bottom: innerHeight - r.top + 6, maxHeight: Math.min(520, r.top - 14) } : { top: r.bottom + 6, maxHeight: Math.min(520, below) }) });
    };
    place();
    const id = requestAnimationFrame(place);
    const onScroll = (e: Event) => { if (!P.current?.contains(e.target as Node)) place(); };
    addEventListener('scroll', onScroll, true);
    addEventListener('resize', place);
    return () => { cancelAnimationFrame(id); removeEventListener('scroll', onScroll, true); removeEventListener('resize', place); };
  }, [anchor, onClose]);
  useEffect(() => {
    P.current?.querySelector<HTMLInputElement>('[data-q]')?.focus({ preventScroll: true });
    const out = (e: MouseEvent) => { if (!P.current?.contains(e.target as Node) && !anchor.contains(e.target as Node)) onClose(); };
    const t = setTimeout(() => document.addEventListener('mousedown', out, true));
    return () => { clearTimeout(t); document.removeEventListener('mousedown', out, true); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const groups: Array<[string, string[]]> = kind === 'country' ? REGIONS : countries.map((c) => [c, citiesOf(c)]);
  const has = (g: string, n: string) => (kind === 'country' ? countries.includes(n) : citySel.some((x) => x[0] === g && x[1] === n));
  const set = (g: string, names: string[], on: boolean) => {
    if (kind === 'country') {
      const next = on ? [...countries, ...names.filter((n) => !countries.includes(n))] : countries.filter((n) => !names.includes(n));
      onChange?.(next, on ? citySel : citySel.filter((x) => !names.includes(x[0])));
    } else {
      const next: CitySel[] = on ? [...citySel, ...names.filter((n) => !has(g, n)).map((n): CitySel => [g, n])] : citySel.filter((x) => !(x[0] === g && names.includes(x[1])));
      onChange?.(countries, next);
    }
  };
  const ql = q.toLowerCase();
  const nAll = COUNTRY_LIST.length, nOn = countries.length;
  const n = kind === 'country' ? countries.length : citySel.length;
  const rows = groups.map(([g, L]) => {
    const vis = ql ? L.filter((x) => x.toLowerCase().includes(ql) || g.toLowerCase().includes(ql)) : L;
    if (ql && !vis.length && kind !== 'city') return null;
    const on = L.filter((x) => has(g, x)).length, ex = open.has(g) || !!ql;
    const add = kind === 'city' && ql && !L.some((x) => x.toLowerCase() === ql);
    return (
      <div key={g}>
        <div className="h-11 px-3 flex items-center gap-3 sticky top-0 bg-white z-[1]">
          <Ck checked={!!on && on === L.length} mixed={on > 0 && on < L.length} disabled={!L.length} label={`Select all in ${g}`} onChange={() => { set(g, L, !L.every((x) => has(g, x))); setOpen((s) => new Set(s).add(g)); }} />
          <button type="button" className="flex-1 min-w-0 flex items-center gap-2 text-left text-sm font-semibold text-grey-1000" aria-expanded={ex} onClick={() => setOpen((s) => { const x = new Set(s); if (x.has(g)) x.delete(g); else x.add(g); return x; })}>
            {kind === 'city' ? <CountryFlag name={g} /> : null}
            <span className="truncate">{g}</span>
            <span className="text-xs font-normal text-grey-600">{on} of {L.length}</span>
            <span className={clsx('ml-auto transition', ex && 'rotate-180')}><Icon name="v:chevD" size={16} color="var(--c-grey-800)" /></span>
          </button>
        </div>
        {ex ? (
          <>
            {vis.map((x) => (
              <label key={x} className="h-10 flex items-center gap-3 text-sm text-grey-900 hover:bg-primary-50 cursor-pointer" style={{ padding: '0 12px 0 42px' }}>
                <Ck checked={has(g, x)} onChange={() => set(g, [x], !has(g, x))} />{kind === 'country' ? <CountryFlag name={x} /> : null}<span className="truncate">{x}</span>
              </label>
            ))}
            {add ? (
              <button type="button" className="h-10 w-full flex items-center gap-2 text-sm text-primary-1000 hover:bg-primary-50 text-left" style={{ padding: '0 12px 0 42px' }} onClick={() => { set(g, [q.trim()], true); setQ(''); }}>
                <Icon name="v:plus" size={16} color="var(--c-primary-1000)" strokeWidth={2} />Add “{q.trim()}” in {g}
              </button>
            ) : null}
            {L.length ? null : <div className="py-2 text-xs text-grey-600" style={{ paddingLeft: 42, paddingRight: 12 }}>No cities listed. Type a city to add it.</div>}
          </>
        ) : null}
      </div>
    );
  });
  return createPortal(
    <div ref={P} className="pop2 geom flex flex-col" role="dialog" aria-label={kind === 'country' ? 'Select countries' : 'Select cities'} style={style} onClick={(e) => e.stopPropagation()} onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); anchor.focus(); } }}>
      <div className="p-3 border-b border-primary-100 shrink-0">
        <div className="h-10 rounded-xl border border-primary-200 px-3 flex items-center gap-2">
          <Icon name="v:search" size={16} color="var(--c-grey-700)" />
          <input data-q className="flex-1 min-w-0 bg-transparent outline-none text-sm" placeholder={`Search ${kind === 'country' ? 'countries or regions' : 'cities'}`} value={q} aria-label="Search" onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      <div data-b className="flex-1 min-h-0 overflow-y-auto py-1">
        {kind === 'country' && (!ql || 'worldwide all countries'.includes(ql)) ? (
          <div className="h-11 px-3 flex items-center gap-3 border-b border-primary-100">
            <Ck checked={nOn >= nAll} mixed={nOn > 0 && nOn < nAll} label="Worldwide, all countries" onChange={() => (nOn >= nAll ? onChange?.([], []) : onChange?.([...COUNTRY_LIST], citySel))} />
            <span className="w-5 h-5 inline-flex items-center justify-center text-primary-1000"><Icon name="vx:global" size={18} /></span>
            <span className="text-sm font-semibold text-grey-1000">Worldwide</span>
            <span className="text-xs text-grey-600">{nOn} of {nAll}</span>
          </div>
        ) : null}
        {rows.some(Boolean) ? rows : <div className="px-4 py-8 text-center text-sm text-grey-600">No {kind === 'country' ? 'countries' : 'cities'} found{kind === 'city' ? '. Type a city to add it.' : '.'}</div>}
      </div>
      <div className="shrink-0 border-t border-primary-100 px-3 py-2.5 flex items-center gap-2">
        <span className="text-xs text-grey-600 flex-1">{n} selected</span>
        <button type="button" className="btn btn-w h-9 px-3" disabled={!n} onClick={() => (kind === 'country' ? onChange?.([], []) : onChange?.(countries, []))}>Clear</button>
        <button type="button" className="btn btn-p h-9 px-4" onClick={onClose}>Done</button>
      </div>
    </div>,
    document.body,
  );
}
