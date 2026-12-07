import { FC_CODES } from '@/components/molecules/CountryCodePicker';

/** Phone value: `[dial code or null, national number]`. Older sample data may be a string. */
export type PhoneValue = [string | null, string] | readonly [string | null, string];

const BYLEN = [...FC_CODES].sort((a, b) => b[0].length - a[0].length);

/** Prototype `phParse`: any stored value → `[code, number]` (unknown start = `+20`), or `null` when empty. */
export function phParse(v: unknown): [string | null, string] | null {
  if (Array.isArray(v)) return v as [string | null, string];
  if (!v) return null;
  const x = String(v).replace(/[\s()-]/g, '');
  const c = BYLEN.find((k) => x.startsWith(k[0]));
  return c ? [c[0], x.slice(c[0].length)] : ['+20', x.replace(/^\+/, '')];
}

/** Prototype `split` of the one-field editor: "+20 100…" → `['+20','100…']` · unknown "+999 12…" → `['+999','12…']` · "100…" → `[null,'100…']`. */
export function phSplit(t: string): [string | null, string] {
  let x = t.trim().replace(/[().-]/g, '');
  if (x.startsWith('00')) x = `+${x.slice(2)}`;
  if (!x.startsWith('+')) return [null, x.replace(/\s/g, '')];
  const sp = x.match(/^(\+\d{1,4})\s+(.*)$/);
  if (sp) return [sp[1], sp[2].replace(/\s/g, '')];
  const y = x.replace(/\s/g, '');
  const c = BYLEN.find((k) => y.startsWith(k[0]));
  return c ? [c[0], y.slice(c[0].length)] : [(y.match(/^\+\d{0,4}/) as RegExpMatchArray)[0], y.replace(/^\+\d{0,4}/, '')];
}

/** Flag emoji of a dial code, `undefined` for none / unknown. */
export const phFlagOf = (c: string | null | undefined) => (c ? FC_CODES.find((x) => x[0] === c)?.[1] : undefined);
