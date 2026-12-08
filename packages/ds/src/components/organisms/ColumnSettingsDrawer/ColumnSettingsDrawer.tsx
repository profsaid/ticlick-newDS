import { useRef, useState } from 'react';
import { Icon } from '@/components/atoms/Icon';
import { ColumnRow } from '@/components/molecules/ColumnRow';
import { Drawer } from '@/components/molecules/Drawer';

/** One column in the Columns drawer. */
export interface ColumnSetting {
  /** Column key. */
  key: string;
  /** Original column name. */
  label: string;
  /** Name given on this view (shows "Original: …" under it). */
  renamed?: string;
  /** Shown in the table. */
  visible: boolean;
  /** Pinned to the left. */
  pinned?: boolean;
  /** Custom column (own tag, edit and delete buttons, no rename). */
  custom?: boolean;
}

export interface ColumnSettingsDrawerProps {
  /** Name of the first column, always shown and always first ("Lead"). */
  firstLabel: string;
  /** The other columns in table order (not the first, not Actions). */
  columns: ColumnSetting[];
  /** The order, shown / hidden, pins or names changed: the footer with Save appears. */
  onChange?: (columns: ColumnSetting[]) => void;
  /** The view in use; the footer then offers "Save to “name”" and "Save as new view". */
  viewName?: string | null;
  /** The footer is asking for a view name (Save as new view). Omit for local state. */
  saving?: boolean;
  /** Reset pressed: back to the default columns. */
  onReset?: () => void;
  /** Add column pressed. */
  onAddColumn?: () => void;
  onEditCustom?: (key: string) => void;
  onDeleteCustom?: (key: string) => void;
  /** Save to the current view (or Save view when none). */
  onUpdateView?: () => void;
  /** Save view with a new name. */
  onSaveView?: (name: string) => void;
  /** Close (x, Esc, backdrop). */
  onClose?: () => void;
  /** Draw inside the page instead of fixed to the window (stories). */
  inline?: boolean;
  /** `inline`: height of the stage in px (the page height the drawer fills). Default 560. */
  inlineHeight?: number;
  /** Starting search text (stories: the empty result). */
  defaultQuery?: string;
  /** Show the footer as if something changed (stories). */
  changed?: boolean;
}

/** The Columns drawer (frozen v1.0.0, prototype `colSettings`): search, "n of m columns shown", Reset, Add column, then a row per column to show / hide, reorder (drag or arrow keys), rename on this view and pin; after a change a footer saves the view. */
export function ColumnSettingsDrawer({
  firstLabel, columns: init, onChange, viewName, saving: savingProp, onReset, onAddColumn, onEditCustom, onDeleteCustom, onUpdateView, onSaveView, onClose, inline, inlineHeight, defaultQuery = '', changed: changedProp,
}: ColumnSettingsDrawerProps) {
  const [cols, setCols] = useState(init);
  const snap = useRef(JSON.stringify(init));
  const [q, setQ] = useState(defaultQuery);
  const [ren, setRen] = useState<string | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const [drop, setDrop] = useState<{ key: string; edge: 'above' | 'below' } | null>(null);
  const [savingLocal, setSavingLocal] = useState(false);
  const [name, setName] = useState('');
  const [nameErr, setNameErr] = useState(false);
  const saving = savingProp ?? savingLocal;
  const set = (n: ColumnSetting[]) => { setCols(n); onChange?.(n); };
  const patch = (key: string, p: Partial<ColumnSetting>) => set(cols.map((c) => (c.key === key ? { ...c, ...p } : c)));
  const lbl = (c: ColumnSetting) => c.renamed || c.label;
  const t = q.toLowerCase();
  const vis = cols.filter((c) => !t || lbl(c).toLowerCase().includes(t));
  const changed = changedProp ?? JSON.stringify(cols) !== snap.current;
  const move = (k: string, to: number) => { const a = cols.filter((c) => c.key !== k); a.splice(to, 0, cols.find((c) => c.key === k) as ColumnSetting); set(a); };
  const shown = cols.filter((c) => c.visible).length;
  const showFooter = changed || saving;

  return (
    <div data-v1="" style={{ display: 'contents' }}>
    <Drawer title="Columns" width={420} overlay="dim" inline={inline} inlineHeight={inlineHeight} onClose={onClose} bodyClassName="flex flex-col !overflow-hidden">
      <div className="px-5 pt-4 pb-2">
        <div className="h-10 px-3 rounded-xl border border-primary-200 bg-app-input flex items-center gap-2 focus-within:border-primary-1000">
          <Icon name="v:search" size={16} color="var(--c-grey-600)" />
          <input className="flex-1 min-w-0 bg-transparent border-0 p-0 text-sm outline-none focus:ring-0" value={q} placeholder="Search in columns" aria-label="Search in columns" autoFocus onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="flex items-center justify-between mt-3 text-xs text-grey-600">
          <span>{shown} of {cols.length} columns shown</span>
          <button type="button" className="font-medium text-primary-1000 hover:underline" onClick={onReset}>Reset</button>
        </div>
        <button type="button" className="mt-3 h-10 w-full rounded-lg border border-dashed border-primary-300 text-sm font-medium text-primary-1000 hover:bg-primary-50 inline-flex items-center justify-center gap-1.5" onClick={onAddColumn}><Icon name="v:plus" size={16} />Add column</button>
      </div>
      <div className="flex-1 overflow-y-auto px-3 pb-3">
        <div className="h-11 px-2 flex items-center gap-3 text-sm text-grey-500">
          <span className="w-5" />
          <Icon name="v:check" size={16} color="var(--c-primary-400)" />
          <span className="flex-1">{firstLabel}</span>
          <span className="text-[11px]">Always first</span>
        </div>
        {vis.length ? vis.map((c) => (
          <ColumnRow
            key={c.key} label={lbl(c)} original={c.renamed ? c.label : undefined} visible={c.visible} pinned={c.pinned} custom={c.custom} renaming={ren === c.key}
            dragging={drag === c.key} dropEdge={drop?.key === c.key ? drop.edge : undefined} reorderDisabled={!!q} data-ck={c.key}
            onVisible={(v) => patch(c.key, { visible: v })} onPin={() => patch(c.key, { pinned: !c.pinned })}
            onRename={() => setRen(c.key)} onReset={() => patch(c.key, { renamed: undefined })}
            onRenameDone={(v) => { const x = v.trim(); setRen(null); patch(c.key, { renamed: x && x !== c.label ? x : undefined }); }}
            onEditCustom={() => onEditCustom?.(c.key)} onDeleteCustom={() => onDeleteCustom?.(c.key)}
            onDragStart={(e) => { setDrag(c.key); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', c.key); } catch { /* ignore */ } }}
            onDragOver={(e) => { if (!drag) return; e.preventDefault(); const b = e.currentTarget.getBoundingClientRect(); setDrop({ key: c.key, edge: e.clientY < b.top + b.height / 2 ? 'above' : 'below' }); }}
            onDrop={(e) => {
              if (!drag) return;
              e.preventDefault();
              if (drag !== c.key) { const a = cols.filter((x) => x.key !== drag); let j = a.findIndex((x) => x.key === c.key); if (drop?.edge === 'below') j += 1; a.splice(j, 0, cols.find((x) => x.key === drag) as ColumnSetting); set(a); }
              setDrag(null); setDrop(null);
            }}
            onDragEnd={() => { setDrag(null); setDrop(null); }}
            onKeyDown={(e) => {
              const h = (e.target as HTMLElement).closest('.drag-h');
              if (!h || !['ArrowUp', 'ArrowDown'].includes(e.key)) return;
              e.preventDefault();
              const i = cols.findIndex((x) => x.key === c.key);
              const j = i + (e.key === 'ArrowUp' ? -1 : 1);
              if (j >= 0 && j < cols.length) move(c.key, j);
            }}
          />
        )) : <div className="py-8 text-center text-sm text-grey-500">No columns match “{q}”</div>}
      </div>
      {showFooter ? (
        <div className="shrink-0 border-t border-primary-200 bg-white p-4 flex flex-col gap-2">
          {saving ? (
            <>
              <label className="text-sm font-medium text-grey-900">View name
                <input className={`mt-1.5 w-full h-10 rounded-xl border px-3 text-sm font-normal ${nameErr ? '!border-red-600' : 'border-primary-200'}`} placeholder="e.g. My pinned columns" maxLength={40} value={name} autoFocus onChange={(e) => { setName(e.target.value); setNameErr(false); }} onKeyDown={(e) => { if (e.key === 'Enter') { if (name.trim()) onSaveView?.(name.trim()); else setNameErr(true); } }} />
              </label>
              <div className="flex gap-2">
                <button type="button" className="btn btn-w h-10 flex-1 justify-center" onClick={() => setSavingLocal(false)}>Cancel</button>
                <button type="button" className="btn btn-p h-10 flex-1 justify-center" onClick={() => { if (name.trim()) onSaveView?.(name.trim()); else setNameErr(true); }}>Save view</button>
              </div>
            </>
          ) : (
            <>
              <button type="button" className="btn btn-p h-10 w-full justify-center" onClick={() => (viewName ? onUpdateView?.() : setSavingLocal(true))}>{viewName ? `Save to “${viewName}”` : 'Save view'}</button>
              {viewName ? <button type="button" className="btn btn-w h-10 w-full justify-center" onClick={() => setSavingLocal(true)}>Save as new view</button> : null}
              <div className="text-xs text-grey-500 text-center">Order, pins and column names are saved to the view only.</div>
            </>
          )}
        </div>
      ) : null}
    </Drawer>
    </div>
  );
}
