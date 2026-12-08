import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { Flag, FC_FLAG } from '@/components/atoms/Flag';
import { Icon } from '@/components/atoms/Icon';
import { Calendar } from '@/components/molecules/Calendar';
import { FcPill } from '@/components/molecules/EditableField/fieldView';
import { LabelForm } from '@/components/molecules/LabelForm';
import { OptionList } from '@/components/molecules/OptionList';
import type { OptionListItem } from '@/components/molecules/OptionList';
import { EditorShell } from './EditorShell';
import { useOutside } from './useOutside';

/** Editor types handled here (the phone editor is its own component: `PhoneEditor`). */
export type FieldEditorType = 'short' | 'num' | 'long' | 'date' | 'single' | 'multi' | 'country' | 'dd';

export interface FieldEditorProps {
  /** Which editor. `dd` = plain dropdown (text rows). `country` lists the countries of `FC_FLAG` with their flags. */
  type: FieldEditorType;
  /** Field name: dialog `aria-label` ("Edit Email"), input label, "… is required". */
  label: string;
  /** Current value. Text / number: string or number · date: `YYYY-MM-DD` · single / dropdown / country: the option · multi: the picked options. */
  value?: string | number | string[] | null;
  /** Options of single / multi / dropdown. */
  options?: string[];
  /** Short text / number: max length (short default 80). Long text: max length (counter "n / max"). */
  max?: number;
  /** Number: lowest value (default 0). */
  min?: number;
  /** Number: highest value (default 100). */
  numMax?: number;
  /** Short text: empty is an error ("<label> is required"). */
  required?: boolean;
  /** Short text: returns `true` or the error message (e.g. the e-mail rule). */
  validate?: (v: string) => true | string;
  /** Date: small line above the calendar. */
  hint?: string;
  /** Date: date of birth mode (see `Calendar`). */
  age?: boolean;
  /** Lists: force the search box on (`d.srch`) / off (`d.nos`). Default: only above 5 options. */
  search?: boolean;
  /** Lists: search placeholder. Default "Search <label in lower case>…". */
  searchPlaceholder?: string;
  /** Single / multi: `false` = nothing can be cleared (no Clear row / button). */
  clearable?: boolean;
  /** Single: red footer text. Default "Clear Selection". */
  clearLabel?: string;
  /** Single: first row for "no value" (e.g. "Unassigned"); picking saves `null`. */
  noneLabel?: string;
  /** Single: pill colour classes by option (`d.cls`). */
  optionClass?: Record<string, string>;
  /** Single: custom look of the option (`d.view`), shown inside the row. */
  renderView?: (o: string) => ReactNode;
  /** Custom row content (`d.opt`): replaces the default. */
  renderOption?: (o: string) => ReactNode;
  /** Multi: the labels list. Adds "Create label “x”" and "+ New label" which open the label form. */
  creatable?: boolean;
  /** Labels: Create pressed in the form. The host adds the label to `options`. */
  onCreateLabel?: (name: string, color: string) => void;
  /** The cell the editor opens from (positions the floating box). */
  anchor?: HTMLElement | null;
  /** Draw in the page flow instead of `position: fixed` (stories, docs). */
  inline?: boolean;
  /** Box width. Defaults: text / number = the cell, long 320, date 280, single / country / dropdown 250, multi 300. */
  width?: number;
  /** Start in the error state with this message (story / docs). */
  error?: string;
  /** Save. Text: the trimmed string (number: the number, or `''` when emptied) · date: `YYYY-MM-DD`, `''` = cleared · single: the option, `null` = none row, `''` = cleared · multi: the picked options (`[]` = cleared). */
  onSave?: (value: string | number | string[] | null) => void;
  /** Esc, a press outside a list / date editor, or Cancel. Nothing is saved. */
  onCancel?: () => void;
  /** After a successful save with Tab: open the next (`back` = Shift+Tab: previous) cell. */
  onTab?: (back: boolean) => void;
}

const WIDTH: Record<FieldEditorType, number> = { short: 0, num: 0, long: 320, date: 280, single: 250, country: 250, dd: 250, multi: 300 };

/** Text and number editor: one bordered input over the cell, number steppers, inline error bubble. Enter / Tab / outside press save. */
function TextEditor({ type, label, value, max, min = 0, numMax = 100, required, validate, anchor, inline, width, error: e0 = '', onSave, onCancel, onTab }: FieldEditorProps) {
  const num = type === 'num';
  const [err, setErr] = useState(e0);
  const [text, setText] = useState(value == null ? '' : String(value));
  const box = useRef<HTMLDivElement>(null);
  const inp = useRef<HTMLInputElement>(null);
  useEffect(() => { inp.current?.focus(); inp.current?.select(); }, []);
  const commit = (): boolean => {
    let x: string | number = text.trim();
    if (num) {
      if (x === '') { onSave?.(''); return true; }
      if (!/^\d+$/.test(x)) { setErr('Numbers only'); return false; }
      x = +x;
      if (x < min || x > numMax) { setErr(`Enter a number from ${min} to ${numMax}`); return false; }
    } else {
      if (!x && required) { setErr(`${label} is required`); return false; }
      if (x && validate) { const ok = validate(x); if (ok !== true) { setErr(ok); return false; } }
    }
    onSave?.(x);
    return true;
  };
  useOutside(box, anchor, () => { commit(); });
  const step = (s: number) => { const n = (parseInt(text, 10) || 0) + s; setText(String(Math.min(numMax, Math.max(min, n)))); setErr(''); };
  const keys = (ev: KeyboardEvent<HTMLInputElement>) => {
    if (ev.key === 'Escape') { ev.preventDefault(); onCancel?.(); }
    else if (ev.key === 'Enter') { ev.preventDefault(); commit(); }
    else if (ev.key === 'Tab') { ev.preventDefault(); if (commit()) onTab?.(ev.shiftKey); }
  };
  return (
    <EditorShell type={type} label={label} anchor={anchor} inline={inline} width={width ?? WIDTH[type]} over error={err} boxRef={box}>
      <input
        ref={inp}
        className={`fc-in ${num ? 'tnum' : ''}`}
        inputMode={num ? 'numeric' : undefined}
        value={text}
        aria-label={label}
        maxLength={max || 80}
        onChange={(e) => { setText(e.target.value); setErr(''); }}
        onKeyDown={keys}
      />
      {num ? (
        <span className="fc-step">
          <button type="button" data-s="1" aria-label="Increase" onMouseDown={(e) => { e.preventDefault(); step(1); }}><Icon name="v:chevD" size={14} /></button>
          <button type="button" data-s="-1" aria-label="Decrease" onMouseDown={(e) => { e.preventDefault(); step(-1); }}><Icon name="v:chevD" size={14} /></button>
        </span>
      ) : null}
    </EditorShell>
  );
}

/** Long text editor: textarea with a "n / max" counter and the "⌘ Enter to save · Esc to cancel" hint. */
function LongEditor({ label, value, max = 500, anchor, inline, width, error: e0 = '', onSave, onCancel, onTab }: FieldEditorProps) {
  const [text, setText] = useState(value == null ? '' : String(value));
  const box = useRef<HTMLDivElement>(null);
  const ta = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { const t = ta.current; if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }, []);
  const commit = () => { onSave?.(text.trim()); return true; };
  useOutside(box, anchor, () => { commit(); });
  const keys = (ev: KeyboardEvent<HTMLTextAreaElement>) => {
    if (ev.key === 'Escape') { ev.preventDefault(); onCancel?.(); }
    else if (ev.key === 'Enter' && (ev.metaKey || ev.ctrlKey)) { ev.preventDefault(); commit(); }
    else if (ev.key === 'Tab') { ev.preventDefault(); if (commit()) onTab?.(ev.shiftKey); }
  };
  return (
    <EditorShell type="long" label={label} anchor={anchor} inline={inline} width={width ?? WIDTH.long} over error={e0} boxRef={box}>
      <textarea ref={ta} className="fc-ta" rows={5} maxLength={max} aria-label={label} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={keys} />
      <div className="fc-foot">
        <span className="fc-cnt">{text.length} / {max}</span>
        <span className="text-xs text-grey-500">⌘ Enter to save · Esc to cancel</span>
      </div>
    </EditorShell>
  );
}

/** Date editor: the calendar in the floating box. A day, "Today" or "Clear Selection" saves at once. */
function DateEditor({ label, value, hint, age, anchor, inline, width, onSave, onCancel }: FieldEditorProps) {
  const box = useRef<HTMLDivElement>(null);
  useOutside(box, anchor, () => onCancel?.());
  useEffect(() => { box.current?.focus(); }, []);
  return (
    <EditorShell type="date" label={label} anchor={anchor} inline={inline} width={width ?? WIDTH.date} tabIndex={-1} boxRef={box}>
      <Calendar value={typeof value === 'string' ? value : ''} age={age} hint={hint} onSelect={(d) => onSave?.(d)} onClear={() => onSave?.('')} onCancel={onCancel} />
    </EditorShell>
  );
}

/** Single / multi / country / dropdown: search (only above 5 options), 36 px rows, tick or check squares, red clear action, Apply (n) for multi. */
function ListEditor(p: FieldEditorProps) {
  const { type, label, value, search, searchPlaceholder, clearable = true, clearLabel = 'Clear Selection', noneLabel, optionClass, renderView, renderOption, creatable, onCreateLabel, anchor, inline, width, onSave, onCancel } = p;
  const multi = type === 'multi';
  const opts = type === 'country' ? Object.keys(FC_FLAG) : p.options ?? [];
  const [picked, setPicked] = useState<string[]>(multi ? (Array.isArray(value) ? value : []) : []);
  const [form, setForm] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  useOutside(box, anchor, () => onCancel?.());
  const hasSearch = search === undefined ? opts.length > 5 : search;
  // no search box: the editor box itself takes focus, so the arrow keys, Enter and Esc work (prototype `el.focus()`)
  useEffect(() => { if (!hasSearch) box.current?.focus(); }, [hasSearch]);
  const cur = typeof value === 'string' ? value : '';
  const row = (o: string): ReactNode => {
    if (renderOption) return renderOption(o);
    const inner = type === 'single'
      ? (renderView ? <span className="min-w-0 truncate">{renderView(o)}</span>
        : optionClass ? <span className={`fc-pill fc-shrink ${optionClass[o] || 'bg-grey-100 text-grey-700'}`}><span className="truncate">{o}</span></span>
        : <FcPill value={o} options={opts} />)
      : <span className="flex-1 text-left truncate">{o}</span>;
    return type === 'country' ? <><span><Flag country={o} /></span>{inner}</> : inner;
  };
  const items: OptionListItem[] = opts.map((o) => ({ value: o, content: row(o) }));
  const forceSearch = search === undefined ? 'auto' : search;
  const toggle = (o: string) => setPicked((s) => (s.includes(o) ? s.filter((x) => x !== o) : [...s, o]));
  const back = (extra?: string) => { if (extra && !picked.includes(extra)) setPicked((s) => [...s, extra]); setForm(null); };
  const keys = (ev: KeyboardEvent<HTMLDivElement>) => {
    if (form !== null) return;
    if (ev.key === 'Escape') { ev.preventDefault(); onCancel?.(); }
    else if (ev.key === 'Enter' && multi) { ev.preventDefault(); onSave?.(picked); }
  };
  if (form !== null) {
    return (
      <EditorShell type={type} label={label} anchor={anchor} inline={inline} width={width ?? WIDTH[type]} boxRef={box}>
        <LabelForm
          name={form}
          findExisting={(n) => opts.find((o) => o.toLowerCase() === n.toLowerCase())}
          onCreate={(n, c) => { onCreateLabel?.(n, c); back(n); }}
          onCancel={() => back()}
          onSelectExisting={(n) => back(n)}
        />
      </EditorShell>
    );
  }
  return (
    <EditorShell type={type} label={label} anchor={anchor} inline={inline} width={width ?? WIDTH[type]} tabIndex={-1} boxRef={box} onKeyDown={keys}>
      <OptionList
        options={items}
        selected={multi ? picked : cur ? [cur] : []}
        multi={multi}
        search={forceSearch}
        searchPlaceholder={searchPlaceholder ?? `Search ${label.toLowerCase()}…`}
        searchLabel={`Search ${label}`}
        noneLabel={!multi ? noneLabel : undefined}
        onCreate={creatable ? (n) => setForm(n) : undefined}
        autoFocus
        onPick={(o) => (multi ? toggle(o) : onSave?.(o))}
        onNone={() => onSave?.(null)}
      />
      {multi && creatable ? (
        <div className="fc-newl"><button type="button" data-x="new" onClick={() => setForm('')}><Icon name="v:plus" size={14} />New label</button></div>
      ) : null}
      {multi ? (
        <div className="fc-foot">
          {clearable ? <button type="button" className="fc-btn !text-red-600 !px-2 whitespace-nowrap" data-x="clearsel" onClick={() => setPicked([])}>Clear Selection</button> : <span />}
          <span className="flex gap-2 items-center">
            <button type="button" className="fc-btn" data-x="cancel" onClick={() => onCancel?.()}>Cancel</button>
            <button type="button" className="fc-btn p whitespace-nowrap fc-cnt" data-x="apply" onClick={() => onSave?.(picked)}>Apply ({picked.length})</button>
          </span>
        </div>
      ) : clearable && cur ? (
        <div className="fc-clr"><button type="button" data-x="clear" onClick={() => onSave?.('')}>{clearLabel}</button></div>
      ) : null}
    </EditorShell>
  );
}

/**
 * The floating editor opened from an editable cell (`fcOpen`): Short Text, Long Text (counter), Numbers (stepper, error), Date, Single Selection, Multiple Selection, Dropdown and Country.
 * Keys: Enter saves (Long Text: ⌘/Ctrl + Enter), Esc cancels, Tab saves and moves on, arrows move in lists. A press outside saves text editors and cancels list / date editors.
 * Saving shows nothing here: the host updates the row and shows the "… updated" toast with Undo.
 */
export function FieldEditor(props: FieldEditorProps) {
  switch (props.type) {
    case 'short':
    case 'num': return <TextEditor {...props} />;
    case 'long': return <LongEditor {...props} />;
    case 'date': return <DateEditor {...props} />;
    default: return <ListEditor {...props} />;
  }
}
