import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Icon } from '@/components/atoms/Icon';

/** The 14 "most picked colours" of the label form (prototype `LBL_SW`), as `#rrggbb`. */
export const LBL_SW: readonly string[] = ['F04438', 'F97316', 'FBBF24', '0E9F6E', '14B8A6', '0EA5E9', '6366F1', '8B5CF6', 'EC4899', '22C55E', 'F43F5E', 'FB7185', '3B82F6', '06B6D4'].map((h) => `#${h}`);

/** Prototype `lblInk`: dark ink on light colours, white on dark ones (as a token). */
export const lblInk = (hex: string): string => {
  const x = parseInt(hex.slice(1), 16);
  const r = x >> 16;
  const g = (x >> 8) & 255;
  const b = x & 255;
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? 'var(--raw-1f1235)' : 'var(--c-white)';
};

/** A colour as CSS without writing the hex: known swatches map to their token (`--raw-<hex>`, or the green palette colour), any custom colour is used as picked. */
export const lblCss = (hex: string): string => {
  const h = hex.slice(1).toLowerCase();
  if (h === '0e9f6e') return 'var(--c-green-500)';
  return LBL_SW.some((c) => c.toLowerCase() === hex.toLowerCase()) ? `var(--raw-${h})` : hex;
};

export interface LabelFormProps {
  /** Starting name (the text typed in the list's search when "Create label" was pressed). */
  name?: string;
  /** Starting colour, `#rrggbb`. Default the first swatch. */
  color?: string;
  /** An existing label with this name (case-insensitive) blocks Create: pass its exact name to show "This label already exists. Select “x”". */
  existing?: string;
  /** Create pressed with a name that is free. Receives the trimmed name and the colour. */
  onCreate?: (name: string, color: string) => void;
  /** Cancel pressed or Esc in the name box. */
  onCancel?: () => void;
  /** The "Select “x”" link of the already-exists message. */
  onSelectExisting?: (name: string) => void;
  /** Checked on Create: returns the existing label's exact name when `name` is taken. Default: use `existing`. */
  findExisting?: (name: string) => string | undefined;
}

/** "New label" form (`lblForm`): name (max 30), 14 colour swatches + custom colour, live preview pill, Cancel / Create (disabled while the name is empty). */
export function LabelForm({ name: name0 = '', color: color0, existing, onCreate, onCancel, onSelectExisting, findExisting }: LabelFormProps) {
  const [nm, setNm] = useState(name0);
  const [col, setCol] = useState(color0 ?? LBL_SW[0]);
  const [dup, setDup] = useState(existing ?? '');
  const input = useRef<HTMLInputElement>(null);
  const create = () => {
    const n = nm.trim();
    if (!n) return;
    const ex = findExisting ? findExisting(n) : existing && existing.toLowerCase() === n.toLowerCase() ? existing : undefined;
    if (ex) { setDup(ex); return; }
    onCreate?.(n, col);
  };
  const key = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { e.preventDefault(); create(); }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onCancel?.(); }
  };
  return (
    <div className="p-3" role="form" aria-label="New label">
      <div className="text-sm font-semibold text-grey-1000 mb-2">New label</div>
      <input
        ref={input}
        autoFocus
        className="fc-in"
        style={{ width: '100%', height: 40, border: '1px solid var(--c-primary-200)', borderRadius: 8, padding: '0 12px', background: 'var(--c-white)' }}
        data-ln
        value={nm}
        placeholder="Label name"
        maxLength={30}
        aria-label="Label name"
        onChange={(e) => { setNm(e.target.value); setDup(''); }}
        onKeyDown={key}
      />
      {dup ? (
        <div className="text-xs text-red-600 mt-1">
          This label already exists. <button type="button" className="underline font-medium" data-lsel onClick={() => onSelectExisting?.(dup)}>Select “{dup}”</button>
        </div>
      ) : null}
      <div className="text-xs text-grey-600 mt-3 mb-1.5">Most picked colours</div>
      <div className="flex flex-wrap gap-2">
        {LBL_SW.map((c) => (
          <button key={c} type="button" className={`lsw ${c === col ? 'on' : ''}`} data-sw={c} style={{ background: lblCss(c) }} aria-label={`Colour ${c}`} aria-pressed={c === col} onClick={() => setCol(c)} />
        ))}
      </div>
      <label className="mt-2.5 inline-flex items-center gap-2 text-xs text-primary-1000 font-medium cursor-pointer">
        Custom colour
        <input type="color" data-lc value={col} onChange={(e) => setCol(e.target.value)} className="w-6 h-6 p-0 border-0 bg-transparent cursor-pointer" aria-label="Custom colour" />
      </label>
      <div className="mt-3 flex items-center gap-2 text-xs text-grey-600">
        Preview <span className="fc-pill" style={{ background: lblCss(col), color: lblInk(col) }}>{nm.trim() || 'Label'}</span>
      </div>
      <div className="flex justify-end gap-2 mt-3">
        <button type="button" className="fc-btn" data-lx onClick={() => onCancel?.()}>Cancel</button>
        <button type="button" className="fc-btn p" data-lok disabled={!nm.trim()} onClick={create}>Create</button>
      </div>
    </div>
  );
}

export interface LabelCreateRowProps {
  /** The name typed in the search. */
  name: string;
  /** Pressed: open the form with this name. */
  onCreate?: (name: string) => void;
}

/** The "Create label “x”" row at the end of the labels list (`lblCreateRow` / `.fc-create`). */
export function LabelCreateRow({ name, onCreate }: LabelCreateRowProps) {
  return (
    <button type="button" className="fc-create" data-x="new" data-name={name} onClick={() => onCreate?.(name)}>
      <Icon name="v:plus" size={16} /><span className="truncate">Create label “{name}”</span>
    </button>
  );
}
