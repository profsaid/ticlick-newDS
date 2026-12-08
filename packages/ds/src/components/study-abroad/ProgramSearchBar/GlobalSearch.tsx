import { useEffect, useRef } from 'react';
import { Avatar } from '@/components/atoms/Avatar';
import { Tag } from '@/components/atoms/Tag';
import { SaIcon } from '../_shared/SaIcon';
import { SaLogo } from '../_shared/SaLogo';
import type { School } from '../_shared/saData';
import '../_shared/sa-base.css';
import './ProgramSearchBar.css';

export interface SearchResult {
  /** Kind shown in the grey tag on the right: School, Program or Participant. */
  k: 'School' | 'Program' | 'Participant';
  /** Main line. */
  label: string;
  /** Second line (city, school name, code). */
  sub: string;
  /** School whose logo is drawn; without it the initials avatar is used. */
  school?: Pick<School, 'id' | 'name' | 'short' | 'logo'>;
}

export interface GlobalSearchProps {
  /** Text in the field. */
  value: string;
  /** Called on every keystroke. */
  onChange?: (value: string) => void;
  /** Rows of the result list (the caller filters schools, programs and participants). */
  results?: SearchResult[];
  /** Whether the list is open. */
  open?: boolean;
  /** Called when the field gets focus or text is typed (to open the list). */
  onOpenChange?: (open: boolean) => void;
  /** Called with the chosen row (click, or Enter on the first row). */
  onSelect?: (result: SearchResult) => void;
}

/** Search field of the top bar: schools, programs and participants in one list, with the "⌘F" hint (`GlobalSearch`). */
export function GlobalSearch({ value, onChange, results = [], open, onOpenChange, onSelect }: GlobalSearchProps) {
  const inRef = useRef<HTMLInputElement>(null);
  const s = value.trim();
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'f') { e.preventDefault(); inRef.current?.focus(); } };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, []);
  return (
    <div className="sa-root gsearch dd">
      <label className="srch">
        <span className="row" style={{ padding: '0 8px 0 12px' }}><SaIcon name="Search" size={16} color="var(--c-grey-800)" /></span>
        <input
          ref={inRef}
          placeholder="Search .."
          aria-label="Search schools, programs and participants"
          value={value}
          onChange={(e) => { onChange?.(e.target.value); onOpenChange?.(true); }}
          onFocus={() => onOpenChange?.(true)}
          onKeyDown={(e) => { if (e.key === 'Enter' && results[0]) onSelect?.(results[0]); }}
        />
        <span className="row kbdw"><span className="kbd">⌘F</span></span>
      </label>
      {open && s && (
        <div className="menu gres" role="listbox">
          {results.length ? results.map((r, i) => (
            <button type="button" key={i} className="sa-opt" role="option" aria-selected={false} onClick={() => onSelect?.(r)}>
              <span className="row g8 ell">
                {r.school ? <SaLogo school={r.school} size={28} /> : <Avatar name={r.label} size={28} />}
                <span className="col ell">
                  <span className="ell" style={{ fontWeight: 500 }}>{r.label}</span>
                  <span className="ell ohint">{r.sub}</span>
                </span>
              </span>
              <Tag tone="grey" size="sm">{r.k}</Tag>
            </button>
          )) : <div className="sa-opt muted">No results for “{value}”</div>}
        </div>
      )}
    </div>
  );
}
