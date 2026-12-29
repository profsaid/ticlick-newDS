import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Flag } from '@/components/atoms/Flag';
import { Checkbox } from '@/components/atoms/Checkbox';

/** A school of the catalog: `[id, name, country code, city, programs, recognized in Egypt (0 / 1)]`. */
export type SchoolsStepSchool = readonly [string, string, string, string, number, number];

export interface SchoolsStepProps {
  /** Countries chosen for the program: code to name. */
  countries: Record<string, string>;
  /** Every school of those countries. */
  schools: ReadonlyArray<SchoolsStepSchool>;
  /** Country shown on the right. */
  country: string;
  /** Ids of the chosen schools (all countries). */
  picked: string[];
  /** Search text (schools of the current country). */
  query?: string;
  onCountry?: (code: string) => void;
  onQuery?: (q: string) => void;
  /** A school toggled. */
  onPick?: (id: string, on: boolean) => void;
  /** "Select all in …" toggled. */
  onPickAll?: (on: boolean) => void;
  onClear?: () => void;
  /** Filter button pressed (its options are not designed in Figma). */
  onFilter?: () => void;
  /** Commission of a school, shown as a chip on the picked rows. Omit for no chips. */
  commission?: (id: string) => SchoolCommission;
}

/** The commission of a picked school, read from its agreement in Catalog Setup (read only here). */
export interface SchoolCommission {
  text: string;
  /** "No commission": grey instead of dark. */
  none?: boolean;
  /** The school has no agreement yet. */
  noAgreement?: boolean;
}

/** Schools step of the Study Abroad program wizard (`stepSchools`): countries column with school and selected counts, search, select-all bar and school rows. Body only, for the WizardFrame. */
export function SchoolsStep({ countries, schools, country, picked, query = '', onCountry, onQuery, onPick, onPickAll, onClear, onFilter, commission }: SchoolsStepProps) {
  const of = (c: string) => schools.filter((s) => s[2] === c);
  const list = of(country);
  const q = query.trim().toLowerCase();
  const vis = list.filter((s) => !q || `${s[1]} ${s[3]}`.toLowerCase().includes(q));
  const n = list.filter((s) => picked.includes(s[0])).length;
  const all = list.length > 0 && n === list.length;
  const cname = countries[country];
  return (
    <div className="p-4 flex gap-4 items-start">
      <div className="w-[300px] shrink-0 rounded-xl bg-white border border-primary-100 p-4">
        <div className="text-xs text-grey-600 mb-3">{Object.keys(countries).length} Selected Countries</div>
        <div className="flex flex-col gap-3">
          {Object.keys(countries).map((c) => {
            const on = c === country;
            return (
              <button key={c} type="button" className={clsx('relative w-full h-[60px] rounded-xl border bg-white px-2 flex items-center gap-3 text-left transition', on ? 'border-primary-1000 ring-1 ring-primary-1000/20' : 'border-primary-200 hover:bg-primary-50')} aria-pressed={on} onClick={() => onCountry?.(c)}>
                <Flag kind="svg" code={c} size={40} />
                <span className="leading-tight">
                  <span className="block text-base text-grey-1000">{countries[c]}</span>
                  <span className="block text-xs text-grey-600">{of(c).length} Schools · {of(c).filter((s) => picked.includes(s[0])).length} Selected</span>
                </span>
                {on && <span className="absolute -right-[7px] top-1/2 -translate-y-1/2 w-3.5 h-3.5 rotate-45 bg-white border-t border-r border-primary-1000" />}
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex-1 min-w-0 rounded-xl bg-white border border-primary-100 p-4">
        <div className="flex h-11 rounded-xl border border-primary-200 overflow-hidden bg-app-input focus-within:border-primary-1000">
          <span className="flex items-center gap-2 flex-1 px-3 text-grey-600">
            <Icon name="v:search" size={16} />
            <input value={query} placeholder="Search in schools" className="flex-1 bg-transparent outline-none text-sm text-grey-900" aria-label="Search in schools" onChange={(e) => onQuery?.(e.target.value)} />
          </span>
          <button type="button" className="px-4 border-l border-primary-200 text-sm font-medium text-grey-900 inline-flex items-center gap-2 hover:bg-primary-50" onClick={onFilter}>
            <Icon name="v:filterQ" size={18} color="var(--c-secondary-1000)" />
            Filter
          </button>
        </div>
        <div className="flex items-center justify-between h-10 rounded-lg bg-primary-50 px-3 mt-3 text-sm">
          <label className="inline-flex items-center gap-2 text-primary-1000 font-medium cursor-pointer">
            <Checkbox checked={all} aria-label={`Select all in ${cname}`} onChange={(e) => onPickAll?.(e.target.checked)} />
            Select all in {cname}
          </label>
          <span className="text-grey-700">({n} of {list.length} selected in {cname}) <button type="button" className="ml-2 text-grey-600 hover:text-grey-1000" onClick={onClear}>Clear Selection</button></span>
        </div>
        <div className="flex flex-col gap-3 mt-3">
          {vis.length ? vis.map((s) => {
            const on = picked.includes(s[0]);
            const com = on ? commission?.(s[0]) : undefined;
            return (
              <label key={s[0]} data-key={`sch-${s[0]}`} className={clsx('flex items-center gap-3 rounded-xl border px-4 h-[60px] cursor-pointer transition', on ? 'border-primary-300 bg-primary-50/50' : 'border-primary-200 bg-white hover:bg-primary-50/40')}>
                <Checkbox checked={on} aria-label={`Select ${s[1]}`} onChange={(e) => onPick?.(s[0], e.target.checked)} />
                <span className="w-10 h-10 rounded-lg bg-primary-50 border border-primary-100 text-[color:var(--raw-1f6fb8)] font-bold text-[11px] flex items-center justify-center shrink-0">{s[0].toUpperCase().slice(0, 4)}</span>
                <span className="leading-tight min-w-0">
                  <span className="block text-base text-grey-1000 truncate">{s[1]}</span>
                  <span className="block text-xs text-grey-600 mt-0.5">
                    <span className="inline-flex items-center gap-1"><Icon name="v:pin" size={13} />{s[3]}</span> • {s[4]} Programs{s[5] ? <> • <span className="text-green-700">✓ Recognized in Egypt</span></> : null}
                  </span>
                </span>
                {com ? (
                  <span className={clsx('ml-auto shrink-0 h-9 px-3 rounded-lg bg-primary-50 text-sm inline-flex items-center gap-1.5', com.none ? 'text-grey-600' : 'text-grey-900')} data-tip={com.noAgreement ? 'Add the agreement in Catalog Setup' : 'From the school’s agreement in Catalog Setup · read only'} aria-label={`Commission for this school: ${com.text}`}>
                    <Icon name="tc:commission" size={16} color={com.none ? 'var(--c-grey-600)' : 'var(--c-primary-1000)'} />{com.text}
                  </span>
                ) : null}
              </label>
            );
          }) : <div className="py-14 text-center text-sm text-grey-600">No schools match your search.</div>}
        </div>
      </div>
    </div>
  );
}
