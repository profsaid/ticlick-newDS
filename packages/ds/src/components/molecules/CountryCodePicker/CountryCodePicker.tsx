import { useEffect, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

/** Country dial codes of the phone editor: `[code, flag, name]` (prototype `FC_CODES`). */
export const FC_CODES: ReadonlyArray<readonly [string, string, string]> = [
  ['+20', '🇪🇬', 'Egypt'], ['+962', '🇯🇴', 'Jordan'], ['+966', '🇸🇦', 'Saudi Arabia'], ['+971', '🇦🇪', 'UAE'], ['+965', '🇰🇼', 'Kuwait'],
  ['+974', '🇶🇦', 'Qatar'], ['+973', '🇧🇭', 'Bahrain'], ['+968', '🇴🇲', 'Oman'], ['+961', '🇱🇧', 'Lebanon'], ['+964', '🇮🇶', 'Iraq'],
  ['+212', '🇲🇦', 'Morocco'], ['+216', '🇹🇳', 'Tunisia'], ['+213', '🇩🇿', 'Algeria'], ['+249', '🇸🇩', 'Sudan'], ['+218', '🇱🇾', 'Libya'],
  ['+90', '🇹🇷', 'Turkey'], ['+1', '🇺🇸', 'United States'], ['+44', '🇬🇧', 'United Kingdom'], ['+49', '🇩🇪', 'Germany'], ['+33', '🇫🇷', 'France'],
  ['+39', '🇮🇹', 'Italy'], ['+31', '🇳🇱', 'Netherlands'], ['+353', '🇮🇪', 'Ireland'], ['+36', '🇭🇺', 'Hungary'], ['+60', '🇲🇾', 'Malaysia'],
];

export interface CountryCodePickerProps {
  /** Shown (`false` = the prototype's `hidden` class, list stays in the DOM). Default true. */
  open?: boolean;
  /** Selected dial code, e.g. `+20`. The row gets the primary colour and a tick. `undefined` / unknown = no row selected. */
  value?: string;
  /** Called with the dial code of the picked country. */
  onPick?: (code: string) => void;
  /** Esc inside the search box: close the list (the host returns focus to its field). */
  onClose?: () => void;
  /** Starting text of the search box (stories / docs). */
  defaultQuery?: string;
  /** Focus the search box on mount (the prototype does when the list opens). */
  autoFocus?: boolean;
  className?: string;
}

/** Searchable country-code list of the phone editor (`.fc-codes`): flag, country name, dial code; "No matches" row. Search matches the name or the code. */
export function CountryCodePicker({ open = true, value, onPick, onClose, defaultQuery = '', autoFocus, className }: CountryCodePickerProps) {
  const [q, setQ] = useState(defaultQuery);
  const input = useRef<HTMLInputElement>(null);
  const on = open && !!value && FC_CODES.some((c) => c[0] === value) ? value : undefined;
  useEffect(() => { if (open && autoFocus) input.current?.focus(); }, [open, autoFocus]);
  useEffect(() => { if (open) setQ(defaultQuery); }, [open, defaultQuery]);
  const t = q.trim().toLowerCase().replace(/^\+/, '');
  const match = (c: readonly [string, string, string]) => !t || (`${c[2]} ${c[0]}`).toLowerCase().includes(t);
  const n = FC_CODES.filter(match).length;
  return (
    <div className={clsx('fc-codes', !open && 'hidden', className)}>
      <div className="fc-srch !p-1 !pb-1">
        <input
          ref={input}
          placeholder="Search country or code…"
          aria-label="Search country or code"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              e.stopPropagation();
              const first = FC_CODES.find(match);
              if (first) onPick?.(first[0]);
            } else if (e.key === 'Escape') {
              e.stopPropagation();
              onClose?.();
            }
          }}
        />
      </div>
      <div className="fc-cl" role="listbox">
        {FC_CODES.map((c) => (
          <button key={c[0] + c[2]} type="button" role="option" data-c={c[0]} aria-selected={on === c[0]} hidden={!match(c)} className={on === c[0] ? 'on' : undefined} onClick={() => onPick?.(c[0])}>
            <span>{c[1]}</span>
            <span className="flex-1 text-left truncate">{c[2]}</span>
            <span className="tnum text-grey-500 text-xs">{c[0]}</span>
            {on === c[0] ? <Icon name="v:tickCircle" size={16} color="var(--c-primary-1000)" /> : null}
          </button>
        ))}
        <div className={clsx('fc-none', n > 0 && 'hidden')}>No matches</div>
      </div>
    </div>
  );
}
