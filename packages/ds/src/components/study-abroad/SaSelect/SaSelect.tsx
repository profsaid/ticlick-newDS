import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { SaFlag } from '../_shared/SaFlag';
import { SaIcon } from '../_shared/SaIcon';
import { SaField } from '../_shared/SaField';
import { useOutside } from '../_shared/useOutside';
import '../_shared/sa-base.css';
import '../ProgramSearchBar/ProgramSearchBar.css';
import '../_shared/sa-app.css';

export interface SaSelectOption {
  /** Value returned by `onChange`. */
  value: string;
  /** Text shown in the menu and, when chosen, in the trigger. */
  label: string;
  /** Country code: draws its flag before the label. */
  flag?: string;
  /** Study Abroad icon name drawn before the label. */
  icon?: string;
  /** Small grey text after the label (a city, a count). */
  hint?: string;
}

interface Common {
  /** Label of the field, the pill placeholder, or the sort prefix. */
  label?: ReactNode;
  /** Options. Plain strings stand for `{ value, label }`. */
  options: (string | SaSelectOption)[];
  /** Placeholder of the closed `field` / `chip` trigger. */
  placeholder?: string;
  /** Search box at the top of the menu. Default true. */
  searchable?: boolean;
  /** Clear row at the bottom of the menu while something is chosen. */
  clearable?: boolean;
  /** Text of the clear row. Default "Clear Selection". */
  clearLabel?: string;
  /** Error look of the `field` trigger. */
  error?: boolean | string;
  /** Visual form: `field` (48 px form field) · `pill` (search bar) · `chip` (small bulk-bar select) · `sort` ("Sort: Best fit"). */
  variant?: 'field' | 'pill' | 'chip' | 'sort';
  /** Study Abroad icon name in the trigger (pill, chip, field). */
  icon?: string;
  /** Menu opens to the left edge of the trigger instead of the right. */
  align?: 'left' | 'right';
  /** Menu width in px. */
  menuWidth?: number;
  /** Replaces the text of the chosen option in the trigger. */
  display?: ReactNode;
  /** Help text under a `field`. */
  help?: ReactNode;
  disabled?: boolean;
  required?: boolean;
  id?: string;
  /** Extra row at the bottom of the menu that creates a new option (shows an input). Label of that row. */
  createLabel?: string;
  /** Called with the new name when the create row is used. */
  onCreate?: (name: string) => void;
}
export type SaSelectProps = Common & (
  | { multiple?: false; value: string; onChange: (value: string) => void }
  | { multiple: true; value: string[]; onChange: (value: string[]) => void }
);

const norm = (o: string | SaSelectOption): SaSelectOption => (typeof o === 'object' ? o : { value: o, label: o });

/** Searchable select / combobox of the Study Abroad app (`Select`): keyboard ArrowUp / ArrowDown / Enter / Esc, type to search, single or multiple choice. */
export function SaSelect(props: SaSelectProps) {
  const { label, options, placeholder = 'Select', searchable = true, clearable, clearLabel = 'Clear Selection', error, variant = 'field', icon, align, menuWidth, display, help, disabled, required, id, createLabel, onCreate } = props;
  const multiple = props.multiple === true;
  const value = props.value;
  const opts = options.map(norm);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [hi, setHi] = useState(-1);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();
  const autoId = useId();
  const fid = id || autoId;
  useOutside(ref, () => setOpen(false), open);
  useEffect(() => { if (!open) { setQ(''); setHi(-1); setCreating(false); setNewName(''); } }, [open]);
  const list = q ? opts.filter((o) => o.label.toLowerCase().includes(q.toLowerCase())) : opts;
  const arr = multiple ? (value as string[]) : [];
  const isOn = (v: string) => (multiple ? arr.includes(v) : value === v);
  const has = multiple ? arr.length > 0 : !!value;
  const pick = (v: string) => {
    if (props.multiple === true) props.onChange(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
    else { props.onChange(v); setOpen(false); }
  };
  const cur = opts.find((o) => o.value === value);
  const shown = display || (multiple ? (arr.length ? (arr.length === 1 ? opts.find((o) => o.value === arr[0])?.label : arr.length + ' selected') : '') : cur?.label);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (!open) setOpen(true); setHi((h) => Math.min(list.length - 1, h + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(0, h - 1)); }
    else if (e.key === 'Enter' || (e.key === ' ' && !searchable)) { e.preventDefault(); if (open && list[hi]) pick(list[hi].value); else setOpen((o) => !o); }
    else if (e.key === 'Escape') setOpen(false);
  };
  const trig = {
    id: fid, role: 'combobox' as const, 'aria-expanded': open, 'aria-controls': listId, 'aria-haspopup': 'listbox' as const,
    'aria-disabled': disabled ? true : undefined, tabIndex: disabled ? -1 : 0,
    onClick: () => { if (!disabled) setOpen((o) => !o); }, onKeyDown: (e: KeyboardEvent) => { if (!disabled) onKey(e); },
  };
  const doCreate = () => { const n = newName.trim(); if (!n || !onCreate) return; onCreate(n); if (props.multiple !== true) props.onChange(n); setOpen(false); };
  let trigger: ReactNode;
  if (variant === 'pill') {
    trigger = (
      <button type="button" className={clsx('ddb', has && 'set')} {...trig}>
        <span className="row g8 ell">{icon && <SaIcon name={icon} size={20} color={has ? 'var(--c-primary-1000)' : 'var(--c-grey-600)'} />}<span className="ddl">{shown || label}</span></span>
        <SaIcon name="chevron-mini" size={20} color="var(--c-grey-800)" />
      </button>
    );
  } else if (variant === 'chip') {
    trigger = <button type="button" className="vis-dd" {...trig}>{icon && <SaIcon name={icon} size={20} />}{shown || placeholder}<SaIcon name="outline/arrow-down" size={16} /></button>;
  } else if (variant === 'sort') {
    trigger = <button type="button" className="sortbtn" {...trig}>{label}: {shown}<SaIcon name="chev" size={16} color="var(--c-grey-600)" /></button>;
  } else {
    trigger = (
      <div className={clsx('inp', error && 'err', disabled && 'dis')} {...trig}>
        {icon && <SaIcon name={icon} size={20} color="var(--c-grey-600)" />}
        <span className={clsx('v f1 ell', shown && 'set')}>{shown || placeholder}</span>
        <SaIcon name="chevron-down" size={16} color="var(--c-grey-600)" />
      </div>
    );
  }
  const menu = open && (
    <div className={clsx('menu', align === 'right' && 'r')} style={menuWidth ? { width: menuWidth } : undefined}>
      {searchable && (
        <div className="msrch">
          <input autoFocus placeholder={'Search ' + (typeof label === 'string' ? label : placeholder !== 'Select' ? placeholder : 'options').toLowerCase() + '…'} aria-label="Search options" value={q} onChange={(e) => { setQ(e.target.value); setHi(0); }} onKeyDown={onKey} />
        </div>
      )}
      <div role="listbox" id={listId} aria-multiselectable={multiple ? true : undefined} className="mlist">
        {list.length ? list.map((o, i) => (
          <button type="button" key={o.value} role="option" aria-selected={isOn(o.value)} className={clsx('opt', isOn(o.value) && 'on', i === hi && 'hi')} onMouseEnter={() => setHi(i)} onClick={() => pick(o.value)}>
            <span className="row g8 ell">
              {multiple && <span className={clsx('mck', isOn(o.value) && 'on')} aria-hidden="true">{isOn(o.value) ? '✓' : ''}</span>}
              {o.flag && <SaFlag code={o.flag} size={24} />}
              {o.icon && <SaIcon name={o.icon} size={20} />}
              <span className="ell">{o.label}</span>
              {o.hint && <span className="ohint">{o.hint}</span>}
            </span>
            {!multiple && isOn(o.value) && <SaIcon name="bold/tick-circle" size={16} color="var(--c-primary-1000)" />}
          </button>
        )) : <div className="opt muted">No matches</div>}
      </div>
      {onCreate && (creating ? (
        <div className="mcreate">
          <input autoFocus value={newName} placeholder={createLabel} aria-label={createLabel} onChange={(e) => setNewName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); doCreate(); } if (e.key === 'Escape') setCreating(false); }} />
          <button type="button" className="btn btn-primary sm" disabled={!newName.trim()} onClick={doCreate}>Add</button>
        </div>
      ) : (
        <button type="button" className="opt clear" onClick={() => setCreating(true)}><span className="row g6"><SaIcon name="outline/add" size={18} color="var(--c-primary-1000)" />{createLabel}</span></button>
      ))}
      {clearable && has && <div className="mclr"><button type="button" onClick={() => { if (props.multiple === true) props.onChange([]); else props.onChange(''); setOpen(false); }}>{clearLabel}</button></div>}
    </div>
  );
  const body = <div className="dd" ref={ref}>{trigger}{menu}</div>;
  return variant === 'field' ? <div className="sa-root"><SaField label={typeof label === 'string' ? label : undefined} htmlFor={fid} required={required} help={help} error={typeof error === 'string' ? error : undefined}>{body}</SaField></div> : <div className="sa-root contents">{body}</div>;
}
