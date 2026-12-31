import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Button } from '@/components/atoms/Button';
import { SaIcon } from '../_shared/SaIcon';
import '../_shared/sa-base.css';
import './ProgramSearchBar.css';

export interface SearchPillProps {
  /** Icon name of the Study Abroad icon table (`tc/destination`, `tc/degree-level`, `tc/lead`, `tc/course`). */
  icon: string;
  /** Placeholder wording shown while nothing is chosen ("Country"). */
  label: string;
  /** Chosen value; the pill turns purple and shows it instead of the label. */
  value?: ReactNode;
}

/** One filter pill of the search bar (`Select variant="pill"` closed). */
export function SearchPill({ icon, label, value }: SearchPillProps) {
  return (
    <div className="dd">
      <button type="button" className={clsx('ddb', value && 'set')} role="combobox" aria-expanded={false} aria-haspopup="listbox">
        <span className="row g8 ell">
          <SaIcon name={icon} size={20} color={value ? 'var(--c-primary-1000)' : 'var(--c-grey-600)'} />
          <span className="ddl">{value || label}</span>
        </span>
        <SaIcon name="chevron-mini" size={20} color="var(--c-grey-800)" />
      </button>
    </div>
  );
}

export interface ProgramSearchBarProps {
  /** Text in the search field. */
  query?: string;
  /** Called on every keystroke. */
  onQueryChange?: (value: string) => void;
  /** The four filter pills: country, study level, for lead, type. */
  country?: ReactNode;
  level?: ReactNode;
  lead?: ReactNode;
  type?: ReactNode;
  /** Called by the "Search" button (form submit). */
  onSearch?: () => void;
  /** Live controls (`SaSelect variant="pill"`) that replace the closed pills. */
  slots?: { country?: ReactNode; level?: ReactNode; lead?: ReactNode; type?: ReactNode };
}

/** Search bar at the top of Program Finder: free text + Country / Study Level / For Lead / Type pills + Search button (`ScreenFinder` hero). */
export function ProgramSearchBar({ query = '', onQueryChange, country, level, lead, type, onSearch, slots }: ProgramSearchBarProps) {
  return (
    <section className="sa-root fsbar">
      <form className="sbar" role="search" onSubmit={(e) => { e.preventDefault(); onSearch?.(); }}>
        <div className="q">
          <label className="row g8 f1 qin">
            <SaIcon name="Search" size={20} color="var(--c-primary-1000)" />
            <input value={query} onChange={(e) => onQueryChange?.(e.target.value)} placeholder="Search about program" aria-label="Search about program" />
            {query && (
              <button type="button" className="clr" aria-label="Clear search" onClick={() => onQueryChange?.('')}>
                <SaIcon name="outline/close-circle" size={18} color="var(--c-grey-600)" />
              </button>
            )}
          </label>
          <span className="vline" />
          {slots?.country ?? <SearchPill icon="tc/destination" label="Country" value={country} />}
          <span className="vline" />
          {slots?.level ?? <SearchPill icon="tc/degree-level" label="Study Level" value={level} />}
          <span className="vline" />
          {slots?.lead ?? <SearchPill icon="tc/lead" label="For Lead" value={lead} />}
          <span className="vline" />
          {slots?.type ?? <SearchPill icon="tc/course" label="Type" value={type} />}
        </div>
        <Button type="submit" size="40"><SaIcon name="magnifier" size={20} color="currentColor" />Search</Button>
      </form>
    </section>
  );
}
