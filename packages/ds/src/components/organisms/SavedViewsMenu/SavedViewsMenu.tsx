import { useState } from 'react';
import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Popover } from '@/components/molecules/Popover';
import { SavedViewRow } from '@/components/molecules/SavedViewRow';
import { FilterBody } from '@/components/organisms/FilterPanel';
import type { FilterBodyProps } from '@/components/organisms/FilterPanel';

/** The bookmark glyph of Saved Views (prototype `SV_ICON`). */
export const SavedViewIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M9 3.5h8.5A2.5 2.5 0 0 1 20 6v14.2a.6.6 0 0 1-.95.5L15 17.8" fill="var(--c-primary-1000)" />
    <path d="M4 7.2A2.7 2.7 0 0 1 6.7 4.5h6.6A2.7 2.7 0 0 1 16 7.2v13a.6.6 0 0 1-.95.5L10 17.2l-5.05 3.5A.6.6 0 0 1 4 20.2v-13z" fill="var(--c-primary-500)" />
  </svg>
);

const Lock = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>;
const Globe = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" /></svg>;
const PinIcon = ({ filled, size = 16 }: { filled: boolean; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 17v5" /><path fill={filled ? 'currentColor' : 'none'} d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" /></svg>
);

/** Who can see a saved view. */
export type ViewPrivacy = 'Private' | 'Public';
const PRIV: [ViewPrivacy, string][] = [['Private', 'Only you can see it'], ['Public', 'Everyone on the team can see it']];
const PRIV_ICO = { Private: <Lock />, Public: <Globe /> };

/* ------------------------------------------------------------------ the Saved Views button of the toolbar */
export interface SavedViewsButtonProps {
  /** Name of the view in use (a saved view, or a system view such as "Website"). Without it the button reads "Saved Views". */
  viewName?: string | null;
  /** In a saved view with extra filters: the button turns into the action bar (x discards, Update View, Create View). */
  dirty?: boolean;
  /** No saved view, but filters are set: the button turns into the bar with x and Create View. */
  filtersOn?: boolean;
  /** `viewName` is a system view (a lead source), not a saved view. With `filtersOn` the x of the bar then goes back to that view instead of clearing everything. */
  system?: boolean;
  /** The menu is open. */
  open?: boolean;
  /** The button (not the x) was pressed. Receives the button, to anchor the menu. */
  onOpen?: (anchor: HTMLElement) => void;
  /** The x beside the name: clear the chosen view. */
  onClearView?: () => void;
  /** The x of the bar: discard the changes / clear the filters. */
  onDiscard?: () => void;
  /** Update View pressed. */
  onUpdateView?: () => void;
  /** Create View pressed. */
  onCreateView?: () => void;
  className?: string;
}

const BookmarkPlus = ({ plus }: { plus?: boolean }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--c-primary-1000)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={plus ? 'M6 3.5h12a1.5 1.5 0 0 1 1.5 1.5v15.3a.5.5 0 0 1-.8.4L12 16l-6.7 4.7a.5.5 0 0 1-.8-.4V5A1.5 1.5 0 0 1 6 3.5zM12 7.5v5M9.5 10h5' : 'M6 3.5h12a1.5 1.5 0 0 1 1.5 1.5v15.3a.5.5 0 0 1-.8.4L12 16l-6.7 4.7a.5.5 0 0 1-.8-.4V5A1.5 1.5 0 0 1 6 3.5zM9.5 10h5'} />
  </svg>
);

/** The Saved Views button of the table toolbar in its four looks (prototype `svBtn`): "Saved Views" · the chosen view with an x · the bar with Update View / Create View when the view has extra filters · the bar with Create View when only filters are set. */
export function SavedViewsButton({ viewName, dirty, filtersOn, system, open = false, onOpen, onClearView, onDiscard, onUpdateView, onCreateView, className }: SavedViewsButtonProps) {
  const saved = !!viewName && !system;
  if ((saved && dirty) || (!saved && filtersOn)) {
    const isDirty = saved && !!dirty;
    const keepSource = !!viewName && !!system;
    return (
      <span data-v1="" className={clsx('inline-flex h-10 shrink-0 rounded-xl border border-primary-200 bg-primary-50 overflow-hidden', className)} role="group" aria-label={isDirty ? 'Unsaved view changes' : 'Filters'}>
        <button type="button" className="w-10 inline-flex items-center justify-center text-grey-600 hover:text-red-600 hover:bg-red-50" aria-label={isDirty ? 'Discard changes' : keepSource ? 'Discard filters and go back to the view' : 'Clear all filters'} title={isDirty ? 'Discard changes and go back to the view' : 'Clear all filters'} onClick={onDiscard}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M9 9l6 6M15 9l-6 6" /></svg>
        </button>
        {isDirty ? (
          <>
            <span className="w-px bg-primary-200" />
            <button type="button" className="px-4 inline-flex items-center gap-2 text-sm font-medium text-primary-1000 hover:bg-primary-100" title={`Save the extra filters into “${viewName}”`} onClick={onUpdateView}><BookmarkPlus />Update View</button>
          </>
        ) : null}
        <span className="w-px bg-primary-200" />
        <button type="button" className="px-4 inline-flex items-center gap-2 text-sm font-medium text-primary-1000 hover:bg-primary-100" title={isDirty ? `New view from “${viewName}” plus the extra filters` : undefined} onClick={onCreateView}><BookmarkPlus plus />Create View</button>
      </span>
    );
  }
  if (viewName) {
    return (
      <span data-v1="" className={clsx('inline-flex h-10 shrink-0 rounded-xl border border-primary-200 bg-primary-50 overflow-hidden', className)} role="group" aria-label="Current view">
        <button type="button" className="w-10 inline-flex items-center justify-center text-primary-1000 hover:text-red-600 hover:bg-red-50 border-r border-primary-200" aria-label={`Clear view ${viewName}`} data-tip="Clear view" onClick={onClearView}><Icon name="v:x" size={16} /></button>
        <button type="button" className="px-3 inline-flex items-center gap-2 text-sm font-medium text-primary-1000 hover:bg-primary-100" aria-haspopup="menu" aria-expanded={open} aria-label={`Saved views — current: ${viewName}`} onClick={(e) => onOpen?.(e.currentTarget)}>
          <SavedViewIcon /><span className="max-w-[180px] truncate">{viewName}</span><span className="inline-flex"><Icon name="v:chevD" size={16} /></span>
        </button>
      </span>
    );
  }
  return (
    <button type="button" data-v1="" data-act="savedViews" className={clsx('h-10 px-4 shrink-0 rounded-xl border border-primary-200 bg-primary-50 hover:bg-primary-100 inline-flex items-center gap-2 text-sm font-medium text-grey-900 transition', className)} aria-haspopup="menu" aria-expanded={open} onClick={(e) => onOpen?.(e.currentTarget)}>
      <SavedViewIcon />Saved Views<span className="text-grey-600 inline-flex"><Icon name="v:chevD" size={16} /></span>
    </button>
  );
}

/* ------------------------------------------------------------------ the save form */
function PrivacyMenu({ priv, onPick, align }: { priv: ViewPrivacy; onPick: (p: ViewPrivacy) => void; align: 'left' | 'right' }) {
  return (
    <div className={clsx('ff-menu', align === 'left' ? '!left-0 !right-auto w-56' : '!left-auto !right-0 w-60')} role="listbox">
      <div className="ff-list">
        {PRIV.map(([o, d]) => (
          <button key={o} type="button" className={clsx('opt !h-auto !py-1.5', priv === o && 'on')} role="option" aria-selected={priv === o} onClick={() => onPick(o)}>
            <span className="inline-flex">{PRIV_ICO[o]}</span>
            <span className="flex-1 min-w-0"><span className="block">{o}</span><span className="block text-[11px] text-grey-500 font-normal">{d}</span></span>
            {priv === o ? <Icon name="v:tickCircle" size={16} color="var(--c-primary-1000)" /> : null}
          </button>
        ))}
      </div>
    </div>
  );
}

export interface SavedViewFormProps {
  /** Privacy. Default `Private`. */
  privacy?: ViewPrivacy;
  /** Set as default view ticked. */
  isDefault?: boolean;
  /** View name typed. */
  name?: string;
  /** Error under the name ("Enter a view name"). */
  error?: string;
  /** The privacy menu is open. */
  privacyOpen?: boolean;
  onPrivacyToggle?: () => void;
  onPrivacyChange?: (p: ViewPrivacy) => void;
  onDefaultToggle?: () => void;
  onNameChange?: (v: string) => void;
  /** Save View pressed (also Enter in the name field). Disabled while the name is empty. */
  onSave?: () => void;
  /** Esc in the name field. */
  onCancel?: () => void;
}

/** The "Save current view" form (prototype `vForm`): privacy, View Name, Set as default view, Save View. */
export function SavedViewForm({ privacy = 'Private', isDefault = false, name = '', error = '', privacyOpen = false, onPrivacyToggle, onPrivacyChange, onDefaultToggle, onNameChange, onSave, onCancel }: SavedViewFormProps) {
  return (
    <div data-v1="" className="p-1.5 flex flex-col gap-3">
      <div className="relative self-start">
        <button type="button" className="h-8 px-3 rounded-lg bg-primary-50 border border-primary-100 text-sm font-medium text-grey-900 inline-flex items-center gap-1.5" aria-haspopup="listbox" aria-expanded={privacyOpen} onClick={onPrivacyToggle}>{PRIV_ICO[privacy]}{privacy}<Icon name="v:chevD" size={14} /></button>
        {privacyOpen ? <PrivacyMenu priv={privacy} align="left" onPick={(p) => onPrivacyChange?.(p)} /> : null}
      </div>
      <label className="block">
        <span className="block text-sm font-medium text-grey-1000 mb-1.5">View Name</span>
        <input className={clsx('inp !h-10 !text-sm w-full', error && '!border-red-600')} value={name} placeholder="e.g. Marketing view" aria-label="View name" aria-invalid={!!error} autoFocus onChange={(e) => onNameChange?.(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') onSave?.(); if (e.key === 'Escape') onCancel?.(); }} />
        {error ? <span className="block text-xs text-red-600 mt-1">{error}</span> : null}
      </label>
      <button type="button" className="self-start inline-flex items-center gap-2 text-sm text-grey-900" aria-pressed={isDefault} onClick={onDefaultToggle}><span className={clsx('ff-ck', isDefault && 'on')} aria-hidden="true">{isDefault ? '✓' : ''}</span>Set as default view</button>
      <button type="button" className="btn btn-p h-10 w-full !text-sm" disabled={!name.trim()} onClick={onSave}><SavedViewIcon />Save View</button>
    </div>
  );
}

/* ------------------------------------------------------------------ the menu */
/** A system (built-in) view. */
export interface SystemView { label: string; value: string }
/** A view saved by a user. */
export interface SavedView { id: string; name: string; shared?: boolean; pinned?: boolean }

export interface SavedViewsMenuProps {
  /** Built-in views (Leads: the lead sources). */
  systemViews?: SystemView[];
  /** The user's saved views. */
  views?: SavedView[];
  /** The saved view in use. */
  currentViewId?: string | null;
  /** The system view in use (its `value`). */
  currentSystem?: string | null;
  /** The system view that opens first (its `value`). */
  defaultSystem?: string | null;
  /** The "Save current view" form is open. Omit for local state. */
  saving?: boolean;
  /** The row whose ⋮ menu is open. Omit for local state. */
  menuViewId?: string | null;
  /** The row being renamed. */
  renamingId?: string | null;
  /** Form values (stories show the empty / error states). */
  form?: Pick<SavedViewFormProps, 'privacy' | 'isDefault' | 'name' | 'error' | 'privacyOpen'>;
  /** Starting search text. */
  defaultQuery?: string;
  onSelectView?: (id: string) => void;
  onSelectSystem?: (value: string) => void;
  onPinSystem?: (value: string) => void;
  onEditView?: (id: string) => void;
  onDeleteView?: (id: string) => void;
  /** Save View pressed with the form's values. */
  onSave?: (v: { name: string; privacy: ViewPrivacy; isDefault: boolean }) => void;
  anchor?: HTMLElement | null;
  onClose?: () => void;
}

/** The Saved Views menu (frozen v1.0.0, prototype `viewsPop`): search, System views (with the default pin), My views, Shared with team, and Save current view with its form. */
export function SavedViewsMenu({
  systemViews = [], views = [], currentViewId = null, currentSystem = null, defaultSystem = null, saving: savingProp, menuViewId, renamingId = null, form, defaultQuery = '',
  onSelectView, onSelectSystem, onPinSystem, onEditView, onDeleteView, onSave, anchor, onClose,
}: SavedViewsMenuProps) {
  const [q, setQ] = useState(defaultQuery);
  const [savingLocal, setSaving] = useState(false);
  const [menuLocal, setMenu] = useState<string | null>(null);
  const [priv, setPriv] = useState<ViewPrivacy>(form?.privacy ?? 'Private');
  const [def, setDef] = useState(form?.isDefault ?? false);
  const [name, setName] = useState(form?.name ?? '');
  const [err, setErr] = useState(form?.error ?? '');
  const [privOpen, setPrivOpen] = useState(form?.privacyOpen ?? false);
  const saving = savingProp ?? savingLocal;
  const menu = menuViewId === undefined ? menuLocal : menuViewId;
  const t = q.toLowerCase();
  const mine = views.filter((v) => !t || v.name.toLowerCase().includes(t)).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
  const defs = systemViews.filter((d) => !t || d.label.toLowerCase().includes(t));
  const row = (v: SavedView) => (
    <SavedViewRow key={v.id} name={v.name} kind="own" current={currentViewId === v.id && !currentSystem} pinned={v.pinned} shared={v.shared} menuOpen={menu === v.id} renaming={renamingId === v.id}
      onSelect={() => onSelectView?.(v.id)} onMore={() => setMenu(menu === v.id ? null : v.id)} onEdit={() => onEditView?.(v.id)} onDelete={() => onDeleteView?.(v.id)} />
  );
  const sec = (title: string, items: ReactNode[]) => (items.length ? <><div className="vsec">{title}</div>{items}</> : null);
  const save = () => {
    if (!name.trim()) { setErr('Enter a view name'); return; }
    onSave?.({ name: name.trim(), privacy: priv, isDefault: def });
    setSaving(false);
    setName('');
  };
  return (
    <Popover data-v1="" width={340} className="p-2" role="menu" aria-label="Views" anchor={anchor} onClose={onClose}>
      <div className="p-1 pb-2">
        <div className="h-10 px-3 rounded-xl border border-primary-200 bg-app-input flex items-center gap-2 focus-within:border-primary-1000">
          <Icon name="v:search" size={16} color="var(--c-grey-600)" />
          <input className="flex-1 min-w-0 bg-transparent border-0 p-0 text-sm outline-none focus:ring-0" value={q} placeholder="Search by name" aria-label="Search views" onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      <div className="max-h-[360px] overflow-y-auto px-1 flex flex-col gap-1.5">
        {sec('System views', defs.map((d) => (
          <SavedViewRow key={d.value} name={d.label} kind="system" current={!currentViewId && currentSystem === d.value} pinned={defaultSystem === d.value} onSelect={() => onSelectSystem?.(d.value)} onPin={() => onPinSystem?.(d.value)} />
        )))}
        {sec('My views', mine.filter((v) => !v.shared).map(row))}
        {sec('Shared with team', mine.filter((v) => v.shared).map(row))}
        {!mine.length && !defs.length ? <div className="py-4 text-center text-xs text-grey-500">No views match “{q}”</div> : null}
        {!views.length && !q ? <div className="px-2 py-2 text-xs text-grey-500">No saved views yet. Filter, sort or group the table, then save it here.</div> : null}
      </div>
      <div className="h-px bg-primary-100 my-1.5" />
      {saving ? (
        <SavedViewForm
          privacy={priv} isDefault={def} name={name} error={err} privacyOpen={privOpen}
          onPrivacyToggle={() => setPrivOpen(!privOpen)} onPrivacyChange={(p) => { setPriv(p); setPrivOpen(false); }} onDefaultToggle={() => setDef(!def)}
          onNameChange={(v) => { setName(v); if (err) setErr(''); }} onSave={save} onCancel={onClose}
        />
      ) : (
        <button type="button" className="opt !text-primary-1000" onClick={() => setSaving(true)}><Icon name="v:plus" size={16} />Save current view</button>
      )}
    </Popover>
  );
}

/* ------------------------------------------------------------------ the edit drawer */
export interface SavedViewEditDrawerProps {
  /** View name (the heading input). */
  name: string;
  /** Privacy of the view. */
  privacy?: ViewPrivacy;
  /** Default view (the pin). */
  pinned?: boolean;
  /** Error under the name. */
  error?: string;
  /** The privacy menu is open. */
  privacyOpen?: boolean;
  /** "Discard your changes to this view?" confirmation in the footer. */
  askDiscard?: boolean;
  /** The filter fields of the view, edited right in the drawer. */
  filter: FilterBodyProps;
  onNameChange?: (v: string) => void;
  onPrivacyToggle?: () => void;
  onPrivacyChange?: (p: ViewPrivacy) => void;
  onPinToggle?: () => void;
  onSave?: () => void;
  /** Cancel, the x, Esc and the backdrop. */
  onCancel?: () => void;
  onKeepEditing?: () => void;
  onDiscard?: () => void;
  /** Draw inside the page instead of fixed to the window (stories). */
  inline?: boolean;
  /** Height of the inline stage. Default 720. */
  inlineHeight?: number;
}

/** The Edit view drawer (prototype `viewEdit`): name, privacy, default pin, the filter fields and Save / Cancel; Cancel with changes asks to discard first. */
export function SavedViewEditDrawer({
  name, privacy = 'Private', pinned = false, error = '', privacyOpen = false, askDiscard = false, filter,
  onNameChange, onPrivacyToggle, onPrivacyChange, onPinToggle, onSave, onCancel, onKeepEditing, onDiscard, inline, inlineHeight = 720,
}: SavedViewEditDrawerProps) {
  return (
    <div
      data-v1="" className="overlay fdrawer !items-stretch !justify-end !p-0" data-fmodal=""
      style={inline ? { position: 'relative', inset: 'auto', zIndex: 0, height: inlineHeight, overflow: 'hidden' } : undefined}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel?.(); }}
      onKeyDown={(e) => { if (e.key === 'Escape') onCancel?.(); }}
    >
      <aside className="w-[480px] max-w-full h-full bg-white flex flex-col shadow-2xl col-drawer" role="dialog" aria-modal="true" aria-label={`Edit view ${name}`}>
        <div className="shrink-0 px-6 pt-5 pb-4 border-b border-primary-100 flex items-start gap-2">
          <div className="flex-1 min-w-0">
            <input className={clsx('inp !h-11 !text-base !font-semibold w-full', error && '!border-red-600')} value={name} aria-label="View name" placeholder="View name" onChange={(e) => onNameChange?.(e.target.value)} />
            {error ? <span className="block text-xs text-red-600 mt-1">{error}</span> : null}
          </div>
          <div className="relative">
            <button type="button" className="h-11 px-3 rounded-xl border border-primary-200 bg-white text-sm font-medium text-grey-900 inline-flex items-center gap-1.5" aria-haspopup="listbox" aria-expanded={privacyOpen} onClick={onPrivacyToggle}>{PRIV_ICO[privacy]}{privacy}<Icon name="v:chevD" size={14} /></button>
            {privacyOpen ? <PrivacyMenu priv={privacy} align="right" onPick={(p) => onPrivacyChange?.(p)} /> : null}
          </div>
          <button type="button" className={clsx('w-11 h-11 rounded-xl border inline-flex items-center justify-center', pinned ? 'border-secondary-300 bg-secondary-100 text-secondary-1100' : 'border-primary-200 text-grey-600 hover:text-secondary-1100')} aria-pressed={pinned} aria-label={pinned ? 'Default view — click to remove' : 'Set as default view'} data-tip={pinned ? 'Default view' : 'Set as default'} onClick={onPinToggle}><PinIcon filled={pinned} size={18} /></button>
          <button type="button" className="w-11 h-11 rounded-xl border border-primary-200 inline-flex items-center justify-center text-grey-600 hover:bg-primary-50 hover:text-grey-1000" aria-label="Close" data-tip="Close (Esc)" onClick={onCancel}><Icon name="v:x" size={18} /></button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto px-6 pt-5" data-fb=""><FilterBody {...filter} /></div>
        <div className="p-6 pt-3 border-t border-primary-100">
          {askDiscard ? (
            <div className="rounded-xl bg-yellow-50 border border-yellow-200 p-3 flex items-center gap-3">
              <span className="text-sm text-grey-900 flex-1">Discard your changes to this view?</span>
              <button type="button" className="btn btn-w h-9 px-3 !text-sm" onClick={onKeepEditing}>Keep editing</button>
              <button type="button" className="btn h-9 px-3 !text-sm bg-red-600 text-white hover:bg-red-700" onClick={onDiscard}>Discard</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <button type="button" className="h-11 rounded-xl bg-primary-1000 text-white text-sm font-semibold hover:bg-primary-900" onClick={onSave}>Save</button>
              <button type="button" className="h-11 rounded-xl border border-primary-1000 text-primary-1000 text-sm font-semibold hover:bg-primary-50" onClick={onCancel}>Cancel</button>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
