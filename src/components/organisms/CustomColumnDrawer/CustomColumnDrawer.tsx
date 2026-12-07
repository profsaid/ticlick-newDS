import { useRef, useState } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Drawer } from '@/components/molecules/Drawer';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';

/** The nine custom column types (prototype `CX_TYPES`): label, id and icon. */
export const CUSTOM_COLUMN_TYPES = [
  { label: 'Short Text', id: 'short', icon: 'v:qText' },
  { label: 'Long Text', id: 'long', icon: 'v:qPara' },
  { label: 'Single Selection', id: 'single', icon: 'v:tickCircle' },
  { label: 'Multiple Selection', id: 'multi', icon: 'v:checkSq' },
  { label: 'Numbers', id: 'num', icon: 'v:math' },
  { label: 'Phone', id: 'phone', icon: 'v:qPhone' },
  { label: 'Date', id: 'date', icon: 'v:calendar' },
  { label: 'Country', id: 'country', icon: 'v:globe' },
  { label: 'Dropdown', id: 'dd', icon: 'v:qDrop' },
] as const;
export type CustomColumnType = (typeof CUSTOM_COLUMN_TYPES)[number]['id'];

const NEEDS_OPTIONS: CustomColumnType[] = ['single', 'multi', 'dd'];

export interface CustomColumnValue {
  name: string;
  type: CustomColumnType;
  /** Options of a Single / Multiple Selection or Dropdown column. */
  options: string[];
}

export interface CustomColumnDrawerProps {
  /** `add` = "Add Column" · `edit` = "Edit Column" (the type is locked: filled cells keep their values). */
  mode?: 'add' | 'edit';
  /** Starting values (edit: the column's). */
  value?: Partial<CustomColumnValue>;
  /** Names of the table's other columns (lower-case compared) — a name that matches one is refused. */
  existingNames?: string[];
  /** Starting errors, to show the error states: name and options. */
  errors?: { name?: string; options?: string };
  /** Add Column / Save pressed with valid values. */
  onSave?: (v: CustomColumnValue) => void;
  /** Cancel, x, Esc, backdrop. */
  onClose?: () => void;
  /** Draw inside the page instead of fixed to the window (stories). */
  inline?: boolean;
  /** `inline`: height of the stage in px. Default 560. */
  inlineHeight?: number;
}

/** The Add / Edit Column drawer (frozen v1.0.0, prototype `cxAddDrawer`): Column Name, Column Type (nine types), Options for the selection types, and a note that the column is added empty. */
export function CustomColumnDrawer({ mode = 'add', value, existingNames = [], errors, onSave, onClose, inline, inlineHeight }: CustomColumnDrawerProps) {
  const ed = mode === 'edit';
  const [name, setName] = useState(value?.name ?? '');
  const [type, setType] = useState<CustomColumnType>(value?.type ?? 'short');
  const [opts, setOpts] = useState<string[]>(value?.options ?? []);
  const [opt, setOpt] = useState('');
  const [err, setErr] = useState<{ name?: string; options?: string }>(errors ?? {});
  const [menu, setMenu] = useState(false);
  const typeBtn = useRef<HTMLButtonElement>(null);
  const T = CUSTOM_COLUMN_TYPES.find((x) => x.id === type) ?? CUSTOM_COLUMN_TYPES[0];
  const needOpts = NEEDS_OPTIONS.includes(type);

  const addOpt = (): string[] | null => {
    const v = opt.trim();
    if (!v) return opts;
    if (opts.some((o) => o.toLowerCase() === v.toLowerCase())) { setErr({ ...err, options: 'This option already exists' }); return null; }
    const n = [...opts, v];
    setOpts(n); setOpt(''); setErr({ ...err, options: '' });
    return n;
  };
  const save = () => {
    const n = name.trim();
    const e: { name?: string; options?: string } = {};
    if (!n) e.name = 'Name is required';
    else if (existingNames.map((x) => x.toLowerCase()).includes(n.toLowerCase())) e.name = 'A column with this name already exists';
    const all = opt.trim() ? addOpt() : opts;
    if (all === null) return;
    if (needOpts && !all.length) e.options = 'Add at least one option';
    setErr(e);
    if (e.name || e.options) return;
    onSave?.({ name: n, type, options: needOpts ? all : [] });
  };

  return (
    <div data-v1="" style={{ display: 'contents' }}>
    <Drawer
      title={ed ? 'Edit Column' : 'Add Column'} width={420} overlay="dim" inline={inline} inlineHeight={inlineHeight} onClose={onClose} bodyClassName="px-5 py-5 flex flex-col gap-5"
      footer={<><button type="button" className="btn btn-w h-11 flex-1 justify-center" onClick={onClose}>Cancel</button><button type="button" className="btn btn-p h-11 flex-1 justify-center" onClick={save}>{ed ? 'Save' : 'Add Column'}</button></>}
    >
      <div>
        <label className="text-sm font-medium text-grey-1000 mb-2 block" htmlFor="cxn">Column Name <span className="text-red-600">*</span></label>
        <input id="cxn" className={clsx('inp', err.name && '!border-red-500 !bg-red-50')} value={name} maxLength={40} placeholder="Enter column name" aria-invalid={!!err.name} autoFocus onChange={(e) => { setName(e.target.value); if (err.name) setErr({ ...err, name: '' }); }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } }} />
        {err.name ? <div className="flex items-center gap-1 text-xs text-red-600 mt-1.5" role="alert"><Icon name="v:info" size={14} color="var(--c-red-600)" />{err.name}</div> : null}
      </div>
      <div>
        <div className="text-sm font-medium text-grey-1000 mb-2">Column Type</div>
        {ed ? (
          <>
            <div className="inp !h-11 flex items-center gap-2 opacity-70" aria-disabled="true"><Icon name={T.icon} size={18} color="var(--c-grey-800)" /><span className="flex-1">{T.label}</span></div>
            <div className="text-xs text-grey-600 mt-1.5">The type can't change after the column is added, so filled cells keep their values.</div>
          </>
        ) : (
          <>
            <button ref={typeBtn} type="button" className="inp !h-11 flex items-center gap-2 text-left" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
              <Icon name={T.icon} size={18} color="var(--c-grey-800)" /><span className="flex-1">{T.label}</span><Icon name="v:chevD" size={16} />
            </button>
            {menu ? (
              <DropdownMenu
                data-v1=""
                anchor={typeBtn.current} fit current={T.label} items={CUSTOM_COLUMN_TYPES.map((x) => ({ label: x.label, icon: x.icon }))}
                onClose={() => setMenu(false)} onPick={(l) => { const ty = CUSTOM_COLUMN_TYPES.find((x) => x.label === l); if (ty) { setType(ty.id); setErr({ ...err, options: '' }); } }}
              />
            ) : null}
          </>
        )}
      </div>
      {needOpts ? (
        <div>
          <div className="text-sm font-medium text-grey-1000 mb-2">Options <span className="text-red-600">*</span></div>
          <div className="flex flex-col gap-2">
            {opts.map((o, i) => (
              <div key={o} className="h-10 px-3 rounded-lg border border-primary-200 flex items-center gap-2 text-sm text-grey-1000">
                <span className="flex-1 truncate">{o}</span>
                <button type="button" className="iconbtn !w-7 !h-7 !rounded-md" aria-label={`Remove ${o}`} onClick={() => setOpts(opts.filter((_, k) => k !== i))}><Icon name="v:x" size={14} /></button>
              </div>
            ))}
            <div className="flex gap-2">
              <input className={clsx('inp flex-1', err.options && '!border-red-500')} value={opt} maxLength={40} placeholder="Add an option and press Enter" aria-label="New option" onChange={(e) => setOpt(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addOpt(); } }} />
              <button type="button" className="btn btn-w h-11 px-3 !text-sm" onClick={() => addOpt()}>Add</button>
            </div>
            {err.options ? <div className="flex items-center gap-1 text-xs text-red-600" role="alert"><Icon name="v:info" size={14} color="var(--c-red-600)" />{err.options}</div> : null}
          </div>
        </div>
      ) : null}
      {ed ? null : (
        <div className="rounded-xl bg-primary-50 px-3 py-2.5 text-xs text-grey-700 flex items-start gap-2">
          <Icon name="v:info" size={16} color="var(--c-primary-1000)" className="!shrink" /><span>The column is added to this table for every row, empty at first. You can fill it from the table cells.</span>
        </div>
      )}
    </Drawer>
    </div>
  );
}
