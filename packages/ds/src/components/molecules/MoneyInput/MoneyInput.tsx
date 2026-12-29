import { useState } from 'react';
import { Icon } from '@/components/atoms/Icon';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';

/** Prototype `CURS`: the currencies of the picker, "<symbol> <code>" (or the code alone). */
export const CURRENCIES = ['$ USD', '€ EUR', '£ GBP', 'EGP', 'SAR', 'AED', 'CA$ CAD', 'A$ AUD'];

export interface MoneyInputProps {
  value: string;
  onChange: (value: string) => void;
  /** Currency symbol shown on the button ("$", "€", "EGP" …). */
  currency: string;
  onCurrency: (currency: string) => void;
  /** Name of the amount field. */
  label: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
}

/** Prototype `saMoneyIn` (20 Dec): an amount with the currency picker at the end of the field. */
export function MoneyInput({ value, onChange, currency, onCurrency, label, placeholder = '0', required, disabled }: MoneyInputProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <div className="flex items-stretch h-11 rounded-xl border border-primary-200 bg-white overflow-hidden focus-within:border-primary-1000 focus-within:ring-1 focus-within:ring-primary-1000">
      <input type="number" min="0" step="any" inputMode="decimal" className="tnum flex-1 min-w-0 border-0 px-3 text-sm focus:ring-0 focus:outline-none" value={value} placeholder={placeholder} aria-label={label} aria-required={required || undefined} disabled={disabled} onChange={(e) => onChange(e.target.value)} />
      <button type="button" className="px-3 inline-flex items-center gap-1 text-sm font-medium text-grey-800 bg-primary-50 border-l border-primary-200 hover:bg-primary-100 shrink-0" aria-label="Currency" aria-haspopup="listbox" onClick={(e) => { e.stopPropagation(); setAnchor(anchor ? null : e.currentTarget); }}>
        {currency}<Icon name="v:chevD" size={12} color="var(--c-primary-900)" />
      </button>
      {anchor ? <DropdownMenu anchor={anchor} open right items={CURRENCIES} current={CURRENCIES.find((c) => c.split(' ')[0] === currency)} field="currency" onClose={() => setAnchor(null)} onPick={(v) => { setAnchor(null); onCurrency(v.split(' ')[0]); }} /> : null}
    </div>
  );
}
