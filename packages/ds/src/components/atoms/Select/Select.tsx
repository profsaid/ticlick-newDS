import { useState } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';

export interface SelectOption { value: string; label: string }

export interface SelectProps {
  /** Options; a string is both value and label. An option with an empty value and a "Select…" label is the grey placeholder and is left out of the menu. */
  options: (string | SelectOption)[];
  /** Chosen value (controlled). Without it the component keeps its own, from `defaultValue`. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  id?: string;
  className?: string;
  style?: React.CSSProperties;
  'aria-label'?: string;
}

/** The design system's select (`.ds-sel`): the prototype shows every browser `<select>` as this button and the unified menu. */
export function Select({ options, value, defaultValue = '', onChange, disabled, id, className, style, 'aria-label': label }: SelectProps) {
  const [own, setOwn] = useState(defaultValue);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const list = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  const cur = list.find((o) => o.value === (value ?? own)) ?? list[0];
  const menu = list.filter((o) => !(o.value === '' && /^select/i.test(o.label)));
  return (
    <>
      <button type="button" id={id} className={clsx(className, 'ds-sel', disabled && 'opacity-50')} style={style} disabled={disabled} aria-haspopup="menu" aria-expanded={!!anchor} aria-label={label ?? 'Select'}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setAnchor(anchor ? null : e.currentTarget); }}>
        <span className={clsx('truncate', cur && !cur.value && 'text-grey-500')}>{cur?.label ?? ''}</span>
        <Icon name="v:chevD" size={16} color="#584777" />
      </button>
      {anchor ? <DropdownMenu anchor={anchor} fit current={cur?.label} items={menu.map((o) => o.label)} onClose={() => setAnchor(null)}
        onPick={(l) => { const o = menu.find((x) => x.label === l); if (!o) return; setOwn(o.value); onChange?.(o.value); anchor.focus(); }} /> : null}
    </>
  );
}
