import { Flag } from '@/components/atoms/Flag';

/** Country names of the Study Abroad codes (prototype `SA_DATA.c`). */
export const COUNTRY_NAMES: Record<string, string> = { DE: 'Germany', UK: 'United Kingdom', NL: 'Netherlands', FR: 'France', IT: 'Italy', IE: 'Ireland', ES: 'Spain', HU: 'Hungary' };

export interface CountryCellProps {
  /** One country code (`DE`): round flag + country name (`ccC`). */
  code?: string;
  /** Several codes: overlapping flags, three at most, "+n" for the rest (`flagsC`). Empty shows a dash. */
  codes?: string[];
}

/** Country column cell for the Study Abroad tables. */
export function CountryCell({ code, codes }: CountryCellProps) {
  if (code) {
    return (
      <span className="flex items-center gap-2 min-w-0"><Flag kind="svg" code={code} size={20} /><span className="cell">{COUNTRY_NAMES[code] || code}</span></span>
    );
  }
  if (!codes || !codes.length) return <span className="text-grey-500">—</span>;
  return (
    <span className="flex items-center">
      {codes.slice(0, 3).map((c, i) => (
        <span key={c} className={`rounded-full ring-2 ring-white ${i ? '-ml-1.5' : ''}`} title={COUNTRY_NAMES[c] || c}><Flag kind="svg" code={c} size={22} /></span>
      ))}
      {codes.length > 3 ? <span className="pill !h-6 !px-2 bg-primary-100 text-grey-700 ml-1">+{codes.length - 3}</span> : null}
    </span>
  );
}
