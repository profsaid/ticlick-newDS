import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Flag } from '@/components/atoms/Flag';
import { Tooltip } from '@/components/atoms/Tooltip';
import { FC_CODES } from '@/components/molecules/CountryCodePicker';
import { phParse } from '@/components/molecules/PhoneEditor/phone';

/** Field types of the editable cell (prototype `FC_DEF[k].t`). `dd` = plain dropdown (text rows, no pill). */
export type FieldType = 'short' | 'long' | 'num' | 'phone' | 'date' | 'single' | 'multi' | 'country' | 'dd';

/** Colour classes cycled for pills of a plain single-select (`FC_PILL`). */
export const FC_PILL = ['bg-primary-100 text-primary-1000', 'bg-blue-100 text-blue-700', 'bg-green-100 text-green-700', 'bg-secondary-100 text-secondary-1100', 'bg-pink-100 text-pink-700', 'bg-teal-100 text-teal-700'];
/** Neutral pill colours (`NEU`). */
export const NEU = 'bg-grey-100 text-grey-800';

/** Pill of a single-select value; colour = position of the value in `options` (`fcPill`). */
export function FcPill({ value, options = [], className }: { value: string; options?: string[]; className?: string }) {
  return <span className={clsx('fc-pill fc-shrink', FC_PILL[Math.max(0, options.indexOf(value)) % FC_PILL.length], className)}><span className="truncate">{value}</span></span>;
}

/** `2002-05-14` → `14 May 2002` (`fcFmtDate`). */
export const fcFmtDate = (v: string) => {
  if (!v) return '';
  const d = new Date(`${v}T00:00`);
  return `${d.getDate()} ${d.toLocaleString('en', { month: 'short' })} ${d.getFullYear()}`;
};
/** Age in years of a date of birth (`fcAge`). */
export const fcAge = (v: string) => {
  const b = new Date(`${v}T00:00`);
  const t = new Date();
  let a = t.getFullYear() - b.getFullYear();
  if (t < new Date(t.getFullYear(), b.getMonth(), b.getDate())) a -= 1;
  return a;
};

export type FieldValue = string | number | string[] | readonly [string | null, string] | null | undefined;

export interface FieldViewOptions {
  /** Options of the field (pill colour order for a plain single-select). */
  options?: string[];
  /** Single-select: pill colour classes by value (`d.cls`). */
  cls?: Record<string, string>;
  /** Multi-select: pill colour class by value (`d.pill`). Default neutral. */
  pill?: (v: string) => string;
  /** Custom view of the value (`d.view`): replaces the default for the type. */
  render?: (v: string) => ReactNode;
  /** Multi-select shows one tag + "+n" (`d.one`, or inside tables). Default 2 tags. */
  oneTag?: boolean;
  /** Date as age in years (title "Born …"). */
  age?: boolean;
}

/** What the cell shows for a value (`fcView`). Returns `null` when the value is empty. */
export function renderFieldValue(type: FieldType, v: FieldValue, o: FieldViewOptions = {}): ReactNode {
  if (v == null || v === '' || (Array.isArray(v) && !v.length)) return null;
  if (o.render && typeof v === 'string') return o.render(v);
  switch (type) {
    case 'single': {
      const s = String(v);
      return o.cls
        ? <span className={clsx('fc-pill fc-shrink', o.cls[s] || 'bg-grey-100 text-grey-700')}><span className="truncate">{s}</span></span>
        : <FcPill value={s} options={o.options} />;
    }
    case 'multi': {
      const a = v as string[];
      const lim = o.oneTag ? 1 : 2;
      const tags = (
        <span className="fc-multi inline-flex items-center gap-1 min-w-0">
          {a.slice(0, lim).map((x) => <span key={x} className={clsx('fc-pill fc-shrink', o.pill ? o.pill(x) : NEU)}><span className="truncate">{x}</span></span>)}
          {a.length > lim ? <span className="fc-pill fc-more bg-grey-100 text-grey-700">+{a.length - lim}</span> : null}
        </span>
      );
      return a.length > 1 ? <Tooltip content={a.join('\n')}>{tags}</Tooltip> : tags;
    }
    case 'num': return <span className="tnum">{String(v)}</span>;
    case 'phone': {
      const p = phParse(v);
      if (!p) return null;
      const c = FC_CODES.find((x) => x[0] === p[0]);
      return <span className="tnum">{`${c ? `${c[1]} ` : ''}${p[0] ? `${p[0]} ` : ''}${p[1]}`}</span>; /* one text node, as the prototype draws it */
    }
    case 'date': return o.age ? <span className="tnum" title={`Born ${fcFmtDate(String(v))}`}>{fcAge(String(v))}</span> : <>{fcFmtDate(String(v))}</>;
    case 'country': return <><Flag country={String(v)} /><span>{String(v)}</span></>;
    case 'long': return <span className="truncate">{String(v)}</span>;
    default: return <span className="truncate">{String(v)}</span>;
  }
}
