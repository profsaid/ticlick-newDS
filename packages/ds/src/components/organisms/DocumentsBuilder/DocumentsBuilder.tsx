import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Switch } from '@/components/atoms/Switch';
import { AddRow } from '@/components/molecules/AddRow';
import { CollapsiblePanel, ListPanel } from '@/components/molecules/CollapsiblePanel';
import { LINKED_DOCUMENTS } from '@/components/organisms/ApplicationBuilder/builderData';
import { FixedTag } from './FixedTag';

export { FixedTag } from './FixedTag';
export { LINKED_DOCUMENTS } from '@/components/organisms/ApplicationBuilder/builderData';

export interface BuilderDocument {
  id: string;
  /** Name students see. */
  name: string;
  /** Document type (`Passport`, `Other` …). */
  type: string;
  /** Fixed document: type is locked, "Fixed" tag shows. */
  fixed?: boolean;
  /** System name of a fixed document; shown under the name when renamed. */
  sysName?: string;
  required?: boolean;
}

export interface DocumentsBuilderProps {
  documents: BuilderDocument[];
  /** Index of the document open for actions. */
  selected?: number;
  /** Fixed documents list `[name, icon]`. Default: the prototype's `LINKED_DOCS`. */
  fixedDocuments?: ReadonlyArray<readonly [string, string]>;
  onSelect?: (index: number) => void;
  onName?: (index: number, name: string) => void;
  /** Type button pressed (opens the type menu). */
  onTypeClick?: (index: number) => void;
  onDelete?: (index: number) => void;
  onDuplicate?: (index: number) => void;
  onRequired?: (index: number, on: boolean) => void;
  onAddCustom?: () => void;
  onAddFixed?: (name: string) => void;
}

const Chev = () => <svg width="8" height="5" viewBox="0 0 8 5" fill="var(--c-grey-1000)"><path d="M0 0h8L4 5Z" /></svg>;
const Sep = () => <span className="w-px h-5 bg-primary-200 mx-3" />;

/** Documents step of the program wizard and of the Core Application (`docsBody`, `stepDocs`, `coreDocs`): document cards (custom / fixed, selected) with the Custom Documents and Fixed Documents panels. Body only, for the WizardFrame. */
export function DocumentsBuilder({ documents, selected = -1, fixedDocuments = LINKED_DOCUMENTS, onSelect, onName, onTypeClick, onDelete, onDuplicate, onRequired, onAddCustom, onAddFixed }: DocumentsBuilderProps) {
  const act = (label: string, icon: string, fn?: () => void) => (
    <button type="button" className="inline-flex items-center gap-2 h-8 px-1 rounded hover:text-primary-1000 transition" onClick={(e) => { e.stopPropagation(); fn?.(); }}>
      <Icon name={icon} size={18} />{label}
    </button>
  );
  return (
    <div className="p-4 flex gap-4 items-start">
      <div className="flex-1 min-w-0 flex flex-col gap-3">
        {documents.length ? documents.map((d, i) => {
          const on = selected === i;
          return (
            <div key={d.id} data-key={d.id} className={clsx('rounded-xl p-4 border transition', on ? 'border-teal-200' : 'border-transparent bg-white')} style={{ ['--lb' as string]: on ? 'var(--raw-f3fbf9)' : 'var(--c-white)', ...(on ? { background: 'var(--raw-f3fbf9)' } : null) }} draggable data-drag="doc" data-idx={i} data-qk={d.id} onClick={() => onSelect?.(i)}>
              <div className="flex justify-center -mt-1 mb-2 cursor-grab relative"><Icon name="v:drag" size={16} color="var(--c-primary-300)" /></div>
              <div className="flex gap-4">
                <div className="flex-1 min-w-0">
                  <div className="fl">
                    <label>{d.fixed ? 'Document name (shown to students)' : 'File Name'}</label>
                    <input value={d.name} aria-label="File name" onChange={(e) => onName?.(i, e.target.value)} />
                  </div>
                  {d.fixed ? <div className="text-xs text-grey-500 mt-1 truncate" data-syslbl hidden={d.name === d.sysName}>System name: {d.sysName}</div> : null}
                </div>
                <button type="button" className={clsx('h-12 w-[202px] rounded-xl border px-4 flex items-center gap-2 text-sm font-medium', d.fixed ? 'border-primary-100 bg-grey-50 text-grey-500 cursor-not-allowed' : 'border-primary-200 bg-white text-grey-1000 hover:bg-primary-50')} disabled={d.fixed} aria-disabled={d.fixed ? true : undefined} title={d.fixed ? 'Fixed documents keep their type' : undefined} aria-haspopup={d.fixed ? undefined : 'menu'} aria-expanded={d.fixed ? undefined : false} onClick={(e) => { e.stopPropagation(); onTypeClick?.(i); }}>
                  <Icon name="v:file" size={20} color="var(--c-primary-1000)" />
                  <span className="flex-1 text-left truncate">{d.type}</span>
                  <Chev />
                </button>
              </div>
              {on || d.fixed ? (
                <div className={clsx('flex items-center text-sm font-medium text-grey-1000', d.fixed ? 'justify-between' : 'justify-end', on ? 'mt-4' : 'mt-2')}>
                  {d.fixed ? <FixedTag /> : null}
                  {on ? (
                    <div className="flex items-center fade-in">
                      {act('Delete', 'v:trash', () => onDelete?.(i))}<Sep />{act('Duplicate', 'v:copy', () => onDuplicate?.(i))}<Sep />
                      <span className="inline-flex items-center gap-2 h-8">Required<Switch aria-label="Required" checked={!!d.required} onChange={(v) => onRequired?.(i, v)} /></span>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        }) : (
          <div className="wcard py-16 flex flex-col items-center gap-2 text-center">
            <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center"><Icon name="v:file" size={24} color="var(--c-primary-1000)" /></div>
            <div className="font-semibold text-grey-1000">No documents yet</div>
            <div className="text-sm text-grey-600">Add a custom document or pick a fixed one from the right.</div>
          </div>
        )}
      </div>
      <div className="w-[400px] shrink-0">
        <CollapsiblePanel title="Custom Documents" tip="Documents you name yourself for this application.">
          <AddRow icon="v:file" label="Add Document" onClick={onAddCustom} />
        </CollapsiblePanel>
        <ListPanel title="Fixed Documents" tip="Ready-made documents from the student profile. You can rename them, but not change their type." items={fixedDocuments.map(([l, i]) => ({ label: l, node: <AddRow icon={`v:${i}`} label={l} onClick={() => onAddFixed?.(l)} /> }))} />
      </div>
    </div>
  );
}
