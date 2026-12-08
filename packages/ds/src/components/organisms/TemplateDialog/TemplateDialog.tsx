import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Checkbox } from '@/components/atoms/Checkbox';
import { Modal } from '@/components/molecules/Modal';
import { inlineOverlay } from '@/components/molecules/Modal';
import { FixedTag } from '@/components/organisms/DocumentsBuilder/FixedTag';

export interface TemplateItem {
  key: string;
  /** Name students see (editable). */
  title: string;
  /** System name of a fixed question. */
  sys?: string;
  /** Answer type. */
  type: string;
  /** Fixed question: type is locked. */
  fixed?: boolean;
  /** Ticked: included when the section is added. */
  on?: boolean;
  /** The application already holds this fixed question: row disabled, "Already in application". */
  already?: boolean;
}

export interface TemplateDialogProps {
  /** Section name (editable). */
  name: string;
  items: TemplateItem[];
  onName?: (name: string) => void;
  onToggle?: (key: string, on: boolean) => void;
  onTitle?: (key: string, title: string) => void;
  /** Type button pressed (custom rows only). */
  onTypeClick?: (key: string) => void;
  onDelete?: (key: string) => void;
  onAddQuestion?: () => void;
  onClose?: () => void;
  /** "Add to application" pressed. */
  onAdd?: () => void;
  /** Draw as a block in the page instead of covering the window (stories). */
  inline?: boolean;
  inlineHeight?: number;
}

/** Recommended-section dialog (`tplOpen`, `tplDraw`): a 520 px side panel with the section name and its questions to untick, rename or extend before adding them to the application. */
export function TemplateDialog({ name, items, onName, onToggle, onTitle, onTypeClick, onDelete, onAddQuestion, onClose, onAdd, inline, inlineHeight = 720 }: TemplateDialogProps) {
  const n = items.filter((i) => i.on && !i.already).length;
  return (
    <div className="overlay !items-stretch !justify-end !p-0" style={inline ? { ...inlineOverlay(inlineHeight), alignItems: 'stretch', justifyContent: 'flex-end', padding: 0 } : undefined} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <aside className="w-[520px] max-w-full h-full bg-white flex flex-col shadow-2xl tpl-in" role="dialog" aria-modal="true" aria-label="Recommended section" style={inline ? { height: inlineHeight } : undefined}>
        <div className="px-6 pt-5 pb-4 border-b border-primary-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-primary-1000 uppercase tracking-wide">Recommended section</span>
            <button type="button" className="iconbtn !w-8 !h-8 !rounded-lg" aria-label="Close" onClick={onClose}><Icon name="v:x" size={16} /></button>
          </div>
          <label className="block text-xs text-grey-600 mt-3 mb-1">Section name</label>
          <input className="inp !h-11 !bg-white text-base font-semibold" value={name} aria-label="Section name" onChange={(e) => onName?.(e.target.value)} />
          <div className="text-xs text-grey-600 mt-2">Untick what you don't need, rename questions or add your own. The template itself won't change.</div>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4 flex flex-col gap-3" data-tpl-body>
          {items.map((i) => (
            <div key={i.key} className={clsx('rounded-xl border p-3 flex items-start gap-3', i.already ? 'border-primary-100 bg-grey-50' : 'border-primary-200 bg-white')} data-tpl-row={i.key}>
              <Checkbox className="mt-3" checked={!!i.on && !i.already} disabled={i.already} aria-label={`Include ${i.title}`} onChange={(e) => onToggle?.(i.key, e.target.checked)} />
              <div className="flex-1 min-w-0">
                <input className={clsx('inp !h-10 !bg-white', i.already && 'opacity-60')} value={i.title} disabled={i.already} placeholder="Question" aria-label="Question name" onChange={(e) => onTitle?.(i.key, e.target.value)} />
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  {i.fixed ? <FixedTag /> : null}
                  {i.fixed && i.title !== i.sys ? <span className="text-xs text-grey-500">System name: {i.sys}</span> : null}
                  {i.already ? <span className="text-xs text-secondary-1100 font-medium">Already in application</span> : null}
                </div>
              </div>
              <button type="button" className={clsx('h-10 w-[150px] shrink-0 rounded-lg border px-2.5 flex items-center gap-1.5 text-xs font-medium', i.fixed ? 'border-primary-100 bg-grey-50 text-grey-500 cursor-not-allowed' : 'border-primary-200 bg-white text-grey-1000 hover:bg-primary-50')} disabled={i.fixed} title={i.fixed ? 'Fixed questions keep their type' : undefined} aria-haspopup={i.fixed ? undefined : 'menu'} aria-expanded={i.fixed ? undefined : false} onClick={() => onTypeClick?.(i.key)}>
                <span className="flex-1 text-left truncate">{i.type}</span>
                <Icon name="v:chevD" size={14} />
              </button>
              {i.fixed ? null : <button type="button" className="p-2 rounded hover:bg-red-100 mt-0.5" aria-label="Remove question" onClick={() => onDelete?.(i.key)}><Icon name="v:trash" size={16} color="var(--c-grey-800)" /></button>}
            </div>
          ))}
          <button type="button" className="dash h-11 inline-flex items-center justify-center gap-2" aria-haspopup="menu" aria-expanded="false" onClick={onAddQuestion}><Icon name="v:plus" size={16} color="var(--c-primary-1000)" strokeWidth={2} />Add question</button>
        </div>
        <div className="px-6 py-4 border-t border-primary-200 flex items-center justify-between gap-3">
          <button type="button" className="btn btn-w h-12 px-5" onClick={onClose}>Cancel</button>
          <button type="button" className="btn btn-p h-12 px-5" disabled={!n} onClick={onAdd}><Icon name="v:plus" size={18} strokeWidth={2} />Add to application ({n} question{n === 1 ? '' : 's'})</button>
        </div>
      </aside>
    </div>
  );
}

export interface AddSectionModalProps {
  /** Section name typed. */
  name?: string;
  /** `start` = from application start, `stage` = at a specific stage. */
  when?: 'start' | 'stage';
  /** Selected stage id. */
  stage?: string;
  /** Stages of the program; none = the "At a specific stage" option is disabled. */
  stages?: Array<{ id: string; name: string }>;
  /** Red messages: `name` ("Section name is required"), `stage` ("Select a stage"). */
  errors?: { name?: string; stage?: string };
  onChange?: (v: { name: string; when: 'start' | 'stage'; stage: string }) => void;
  onCancel?: () => void;
  onAdd?: () => void;
  inline?: boolean;
}

/** "Add Section" dialog (`addSecModal`): section name and where it appears (from the start or at a stage). */
export function AddSectionModal({ name = '', when = 'start', stage = '', stages = [], errors = {}, onChange, onCancel, onAdd, inline }: AddSectionModalProps) {
  const none = !stages.length;
  const set = (p: Partial<{ name: string; when: 'start' | 'stage'; stage: string }>) => onChange?.({ name, when, stage, ...p });
  return (
    <Modal title="Add Section" wide inline={inline} onClose={onCancel} actions={[{ label: 'Cancel', onClick: onCancel }, { label: 'Add Section', variant: 'primary', onClick: onAdd }]}>
      <div className="flex flex-col gap-5">
        <div>
          <div className="fl"><label>Section Name</label><input value={name} placeholder="ex: Visa details" style={errors.name ? { borderColor: 'var(--c-red-600)' } : undefined} onChange={(e) => set({ name: e.target.value })} /></div>
          {errors.name ? <div className="text-xs text-red-600 mt-1.5" role="alert">{errors.name}</div> : null}
        </div>
        <fieldset>
          <legend className="text-sm font-medium text-grey-1000 mb-2">Appears at</legend>
          <label className={clsx('flex items-start gap-3 p-3 rounded-xl border cursor-pointer', when === 'start' ? 'border-primary-1000 bg-primary-50' : 'border-primary-200')}>
            <input type="radio" name="ns-when" value="start" className="mt-1" checked={when === 'start'} onChange={() => set({ when: 'start' })} />
            <span><span className="block font-medium text-grey-1000">From application start</span><span className="block text-grey-600">Students see it as soon as they open the application.</span></span>
          </label>
          <label className={clsx('flex items-start gap-3 p-3 rounded-xl border mt-2', when === 'stage' ? 'border-primary-1000 bg-primary-50' : 'border-primary-200', none ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer')}>
            <input type="radio" name="ns-when" value="stage" className="mt-1" checked={when === 'stage'} disabled={none} onChange={() => set({ when: 'stage' })} />
            <span className="flex-1">
              <span className="block font-medium text-grey-1000">At a specific stage</span>
              <span className="block text-grey-600 mb-2">{none ? 'No stages yet — add a stage in the Stages step first.' : 'Students see it once they reach the selected stage.'}</span>
              <select className="inp" disabled={when !== 'stage'} aria-label="Stage" value={stage} style={errors.stage ? { borderColor: 'var(--c-red-600)' } : undefined} onChange={(e) => set({ stage: e.target.value })}>
                <option value="">Select a stage</option>
                {stages.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              {errors.stage ? <span className="block text-xs text-red-600 mt-1.5" role="alert">{errors.stage}</span> : null}
            </span>
          </label>
        </fieldset>
      </div>
    </Modal>
  );
}
