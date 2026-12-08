import type { InputHTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Kbd } from '@/components/atoms/Kbd';

/** `toolbar` = list-page search with `/` hint and clear button · `menu` = search row on top of a dropdown (`.ddm-s`) · `side` = the "Search .." button of the side menu (opens ⌘K). */
export type SearchInputVariant = 'toolbar' | 'menu' | 'side';

export interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'children'> {
  /** Which prototype search. Default `toolbar`. */
  variant?: SearchInputVariant;
  /** `toolbar` only: called when the clear (x) button is pressed. The button shows while `value` is not empty. */
  onClear?: () => void;
  /** `toolbar` only: content after the field inside the same bordered box (the prototype puts the Filter button here). */
  trailing?: ReactNode;
  /** `side` only: button label. Default "Search ..". */
  label?: string;
}

/** Search field in the three forms the prototype uses. */
export function SearchInput({ variant = 'toolbar', onClear, trailing, label = 'Search ..', className, value, placeholder, ...rest }: SearchInputProps) {
  if (variant === 'menu') {
    return (
      <div className={clsx('ddm-s', className)}>
        <input placeholder={placeholder} aria-label={rest['aria-label'] ?? 'Search options'} value={value} {...rest} />
      </div>
    );
  }
  if (variant === 'side') {
    return (
      <button type="button" className={clsx('w-full h-10 px-3 rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 text-sidemenu-body inline-flex items-center gap-2 text-sm transition', className)} aria-label="Search (⌘K)" title="Search (⌘K)">
        <span className="w-[18px] h-[18px] shrink-0 inline-flex"><Icon name="vx:search-normal" size={18} /></span>
        <span className="tab-label flex-1 text-left">{label}</span>
        <Kbd variant="side">⌘K</Kbd>
      </button>
    );
  }
  const has = value !== undefined && String(value) !== '';
  return (
    <div className={clsx('flex items-center h-10 flex-1 min-w-[240px] max-w-[360px] rounded-xl border border-primary-200 overflow-hidden bg-app-input focus-within:border-primary-1000', className)}>
      <span className="flex items-center gap-2 flex-1 min-w-0 px-3 h-full">
        <Icon name="v:search" size={16} color="var(--c-grey-800)" />
        <input
          value={value}
          placeholder={placeholder}
          className="w-full flex-1 min-w-0 bg-transparent border-0 p-0 text-sm text-grey-800 placeholder-grey-600 focus:ring-0 outline-none"
          aria-label={`${placeholder ?? 'Search'} (press /)`}
          aria-keyshortcuts="/"
          {...rest}
        />
        {has ? (
          <button type="button" onClick={onClear} className="shrink-0 w-[22px] h-[22px] rounded-md inline-flex items-center justify-center text-grey-600 hover:bg-primary-100 hover:text-primary-1000" aria-label="Clear search">
            <Icon name="p:x" size={14} />
          </button>
        ) : (
          <Kbd variant="hint" title="Press / to search">/</Kbd>
        )}
      </span>
      {trailing}
    </div>
  );
}
