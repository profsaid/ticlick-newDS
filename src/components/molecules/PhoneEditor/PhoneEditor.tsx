import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Flag } from '@/components/atoms/Flag';
import { Icon } from '@/components/atoms/Icon';
import { CountryCodePicker } from '@/components/molecules/CountryCodePicker';
import { EditorShell } from '@/components/molecules/FieldEditor/EditorShell';
import { useOutside } from '@/components/molecules/FieldEditor/useOutside';
import { phFlagOf, phParse, phSplit } from './phone';
import type { PhoneValue } from './phone';

export { phParse, phSplit, phFlagOf } from './phone';
export type { PhoneValue } from './phone';

export interface PhoneEditorProps {
  /** Current phone: `[code, number]`, or an older string. Shown in the field as "+20 1001234567". */
  value?: PhoneValue | string | null;
  /** Field name, used for the `aria-label` ("… with country code"). Default "Phone Number". */
  label?: string;
  /** The cell the editor is anchored to (positions the floating box). */
  anchor?: HTMLElement | null;
  /** Draw in the page flow instead of next to the cell (stories). */
  inline?: boolean;
  /** Box width. Default 300 (the prototype's `place(300)`). */
  width?: number;
  /** Start with the country list open (story / docs). */
  listOpen?: boolean;
  /** Start with this error showing (story / docs). */
  error?: string;
  /** Save: `[code, digits]`, or `null` when the field is empty (an empty phone saves an empty value; the host's Undo toast covers it). Enter, Tab and a press outside all save. */
  onSave?: (value: [string | null, string] | null) => void;
  /** Esc: leave without saving. */
  onCancel?: () => void;
  /** After a successful save with Tab: open the next (`back` = Shift+Tab: the previous) cell. */
  onTab?: (back: boolean) => void;
}

/**
 * One-field phone editor (6 Dec): "+20 1001234567". The flag follows the code typed at the start; no code or an unknown code shows the globe.
 * The flag button opens the searchable country list; picking a country replaces the code and keeps the number.
 * Enter, Tab or a press outside saves what is there (empty saves empty). Errors: digits only · check the country code · 7–12 digits.
 */
export function PhoneEditor({ value, label = 'Phone Number', anchor, inline, width = 300, listOpen = false, error: error0 = '', onSave, onCancel, onTab }: PhoneEditorProps) {
  const cur = phParse(value);
  const [text, setText] = useState(cur ? (cur[0] ? `${cur[0]} ` : '') + cur[1] : '');
  const [open, setOpen] = useState(listOpen);
  const [error, setError] = useState(error0);
  const box = useRef<HTMLDivElement>(null);
  const inp = useRef<HTMLInputElement>(null);
  const [code] = phSplit(text);
  const flag = code ? phFlagOf(code) : undefined;

  useEffect(() => {
    const i = inp.current;
    if (i && !listOpen) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
  }, [listOpen]);

  const commit = (): boolean => {
    const t = text.trim();
    if (!t) { onSave?.(null); return true; }
    const [c, n] = phSplit(t);
    const num = n.replace(/^0+/, '');
    if (/\D/.test(n)) { setError('Use digits only'); return false; }
    if (c && !/^\+\d{1,4}$/.test(c)) { setError('Check the country code'); return false; }
    if (!/^\d{7,12}$/.test(num)) { setError('Enter 7–12 digits'); return false; }
    onSave?.([c, num]);
    return true;
  };
  useOutside(box, anchor, () => { commit(); });

  const keys = (ev: KeyboardEvent<HTMLInputElement>) => {
    if (ev.key === 'Escape') { ev.preventDefault(); onCancel?.(); }
    else if (ev.key === 'Enter') { ev.preventDefault(); commit(); }
    else if (ev.key === 'Tab') { ev.preventDefault(); if (commit()) onTab?.(ev.shiftKey); }
  };
  const setCode = (c: string) => {
    const [, n] = phSplit(text);
    setText(`${c} ${n}`);
    setError('');
    setOpen(false);
    window.setTimeout(() => { const i = inp.current; if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } });
  };

  return (
    <EditorShell type="phone" label={label} anchor={anchor} inline={inline} width={width} over error={error} boxRef={box}>
      <div className="fc-ph1">
        <button type="button" className="fc-code fc-code-flag" aria-haspopup="listbox" aria-label={flag ? `Country code ${code} — choose another` : 'Choose a country'} onClick={() => setOpen((o) => !o)}>
          {flag ? flag : <Flag kind="globe" />}
          <Icon name="v:chevD" size={14} />
        </button>
        <input
          ref={inp}
          className="fc-in tnum"
          inputMode="tel"
          value={text}
          aria-label={`${label} with country code`}
          placeholder="+20 1001234567"
          onChange={(e) => { setText(e.target.value); setError(''); }}
          onKeyDown={keys}
        />
      </div>
      <CountryCodePicker open={open} value={flag ? code ?? undefined : undefined} autoFocus onPick={setCode} onClose={() => { setOpen(false); inp.current?.focus(); }} />
    </EditorShell>
  );
}
