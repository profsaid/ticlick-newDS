import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Switch } from '@/components/atoms/Switch';
import { AddRow } from '@/components/molecules/AddRow';
import { CollapsiblePanel, ListPanel, usePanelAccordion } from '@/components/molecules/CollapsiblePanel';
import { LINKED_DOCUMENTS } from '@/components/organisms/ApplicationBuilder/builderData';
import { FixedTag } from './FixedTag';

export { FixedTag } from './FixedTag';
export { LINKED_DOCUMENTS } from '@/components/organisms/ApplicationBuilder/builderData';

/** The 4 file formats of a custom document and their icon (prototype `DOC_FMT`, 20 Dec): `[name, vuesax icon]`. */
export const DOC_FORMATS: ReadonlyArray<readonly [string, string]> = [['Image', 'gallery'], ['Video', 'video'], ['PDF', 'document-text'], ['Document', 'note-text']];

/** The side panels of this step form one single-open group (prototype `PGROUP.docs`); "Custom Documents" is open first. */
export const DOC_PANELS = ['Custom Documents', 'Fixed Documents'] as const;

export interface BuilderDocument {
  id: string;
  /** Name students see. */
  name: string;
  /** Custom document: its file format (`Image`, `Video`, `PDF`, `Document`). Not used by a fixed document. */
  type?: string;
  /** Fixed document: one of the ready-made documents of the student profile, each used once. */
  fixed?: boolean;
  /** System name of a fixed document; shown under the name when renamed. */
  sysName?: string;
  required?: boolean;
  /** Helper note (custom documents). */
  note?: string;
  /** The note field is open. */
  noteOpen?: boolean;
  /** Name of the file the admin uploaded (custom documents). */
  file?: string;
}

export interface DocumentsBuilderProps {
  documents: BuilderDocument[];
  /** Index of the document open for actions. */
  selected?: number;
  /** Fixed documents list `[name, icon]`. Default: the prototype's `LINKED_DOCS`. */
  fixedDocuments?: ReadonlyArray<readonly [string, string]>;
  /** Custom document formats `[name, vuesax icon]`. Default: `DOC_FORMATS`. */
  formats?: ReadonlyArray<readonly [string, string]>;
  /** Open side panel (accordion). `undefined` = none chosen yet ("Custom Documents" is open), `null` = all closed. Omit with `onPanelOpen` for an uncontrolled accordion. */
  panelOpen?: string | null;
  onPanelOpen?: (title: string | null) => void;
  onSelect?: (index: number) => void;
  onName?: (index: number, name: string) => void;
  onNote?: (index: number, note: string) => void;
  /** The note button of a custom document. */
  onToggleNote?: (index: number) => void;
  /** Type button pressed: a custom document opens its 4 formats, a fixed one the 21 fixed documents (the app builds the menu). */
  onTypeClick?: (index: number) => void;
  /** A file chosen with "Upload file" (the app checks the 10 MB limit). */
  onFile?: (index: number, file: File) => void;
  onDelete?: (index: number) => void;
  onDuplicate?: (index: number) => void;
  onRequired?: (index: number, on: boolean) => void;
  /** A format row of "Custom Documents" pressed. */
  onAddCustom?: (format: string) => void;
  onAddFixed?: (name: string) => void;
}

const Chev = () => <svg width="8" height="5" viewBox="0 0 8 5" fill="var(--c-grey-1000)"><path d="M0 0h8L4 5Z" /></svg>;
const Sep = () => <span className="w-px h-5 bg-primary-200 mx-3" />;

/** Documents step of the program wizard and of the Core Application (`docsBody`, `stepDocs`, `coreDocs`): document cards (custom with a note and an upload / fixed, selected) with the Custom Documents and Fixed Documents panels. Body only, for the WizardFrame. */
export function DocumentsBuilder({
  documents, selected = -1, fixedDocuments = LINKED_DOCUMENTS, formats = DOC_FORMATS, panelOpen, onPanelOpen,
  onSelect, onName, onNote, onToggleNote, onTypeClick, onFile, onDelete, onDuplicate, onRequired, onAddCustom, onAddFixed,
}: DocumentsBuilderProps) {
  const acc = usePanelAccordion('Custom Documents', panelOpen, onPanelOpen);
  const act = (label: string, icon: string, fn?: () => void) => (
    <button type="button" className="inline-flex items-center gap-2 h-8 px-1 rounded hover:text-primary-1000 transition" onClick={(e) => { e.stopPropagation(); fn?.(); }}>
      <Icon name={icon} size={18} />{label}
    </button>
  );
  const used = (n: string) => documents.some((d) => d.fixed && d.sysName === n);
  return (
    <div className="p-4 flex gap-4 items-start">
      <div className="flex-1 min-w-0 flex flex-col gap-3">
        {documents.length ? documents.map((d, i) => {
          const on = selected === i;
          const fx = !!d.fixed;
          const ico = fx ? `v:${fixedDocuments.find((x) => x[0] === d.sysName)?.[1] ?? 'file'}` : `vx:${(formats.find((x) => x[0] === d.type) ?? formats[0])[1]}`;
          const label = fx ? d.sysName : d.type;
          return (
            <div key={d.id} data-key={d.id} className={clsx('rounded-xl p-4 border transition', on ? 'border-teal-200' : 'border-transparent bg-white')} style={{ ['--lb' as string]: on ? 'var(--raw-f3fbf9)' : 'var(--c-white)', ...(on ? { background: 'var(--raw-f3fbf9)' } : null) }} draggable data-drag="doc" data-idx={i} data-qk={d.id} onClick={() => onSelect?.(i)}>
              <div className="flex justify-center -mt-1 mb-2 cursor-grab relative"><Icon name="v:drag" size={16} color="var(--c-primary-300)" /></div>
              <div className="flex gap-4">
                <div className="flex-1 min-w-0">
                  <div className="fl">
                    <label>Document name (shown to students)</label>
                    <div className="fl-box flex items-center gap-2 !px-3">
                      <input className="flex-1 min-w-0 bg-transparent outline-none text-sm !h-auto" value={d.name} placeholder={fx ? d.sysName : 'e.g. Signed agreement'} aria-label="Document name" onChange={(e) => onName?.(i, e.target.value)} />
                      {fx ? null : (
                        <button
                          type="button"
                          className={clsx('w-8 h-8 rounded-full inline-flex items-center justify-center shrink-0', d.note || d.noteOpen ? 'bg-primary-100 text-primary-1000' : 'bg-grey-100 text-grey-700 hover:bg-primary-100')}
                          aria-pressed={!!d.noteOpen}
                          aria-label={d.note ? 'Edit note' : 'Add note'}
                          data-tip={d.note ? 'Edit note' : 'Add note'}
                          onClick={(e) => { e.stopPropagation(); onToggleNote?.(i); }}
                        ><Icon name="vx:message-text" size={18} /></button>
                      )}
                    </div>
                  </div>
                  {fx ? <div className="text-xs text-grey-500 mt-1 truncate" data-syslbl hidden={d.name === d.sysName}>System name: {d.sysName}</div> : null}
                </div>
                <button type="button" className="h-12 w-[220px] rounded-xl border border-primary-200 bg-white text-grey-1000 hover:bg-primary-50 px-4 flex items-center gap-2 text-sm font-medium" aria-haspopup="menu" aria-expanded="false" aria-label={`${fx ? 'Fixed document' : 'File format'}: ${label}`} onClick={(e) => { e.stopPropagation(); onTypeClick?.(i); }}>
                  <Icon name={ico} size={20} color="var(--c-primary-1000)" />
                  <span className="flex-1 text-left truncate">{label}</span>
                  <Chev />
                </button>
              </div>
              {!fx && d.noteOpen ? (
                <div className="fl mt-4" onClick={(e) => e.stopPropagation()}>
                  <label>Note</label>
                  <input value={d.note ?? ''} placeholder="Helper text shown to the student" onChange={(e) => onNote?.(i, e.target.value)} />
                </div>
              ) : null}
              {on && !fx ? (
                <div className="flex mt-3">
                  <label className="dash h-10 px-4 inline-flex items-center gap-2 cursor-pointer !text-grey-600 !font-normal min-w-0" onClick={(e) => e.stopPropagation()}>
                    <Icon name="v:upload" size={16} color="var(--c-primary-1000)" />
                    <span className="text-[13px] truncate">{d.file || 'Upload file'}</span>
                    {d.file ? <Icon name="v:check" size={16} color="var(--c-green-500)" strokeWidth={2} /> : <span className="text-[10px] shrink-0">Max size 10 MB</span>}
                    <input type="file" className="hidden" aria-label="Upload file" onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile?.(i, f); e.target.value = ''; }} />
                  </label>
                </div>
              ) : null}
              {on || fx ? (
                <div className={clsx('flex items-center text-sm font-medium text-grey-1000', fx ? 'justify-between' : 'justify-end', on ? 'mt-4' : 'mt-2')}>
                  {fx ? (
                    <span className="inline-flex items-center gap-2">
                      <FixedTag title="Ready-made document linked to the student profile" />
                      {on ? <span className="text-xs font-normal text-grey-600">Students upload an image or PDF</span> : null}
                    </span>
                  ) : null}
                  {on ? (
                    <div className="flex items-center fade-in">
                      {act('Delete', 'v:trash', () => onDelete?.(i))}<Sep />
                      {fx ? null : <>{act('Duplicate', 'v:copy', () => onDuplicate?.(i))}<Sep /></>}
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
        <CollapsiblePanel title="Custom Documents" tip="Documents you name yourself. Pick the file format students upload." {...acc.props('Custom Documents')}>
          {formats.map(([l, i]) => <AddRow key={l} icon={`vx:${i}`} label={l} onClick={() => onAddCustom?.(l)} />)}
        </CollapsiblePanel>
        <ListPanel
          title="Fixed Documents"
          tip="Ready-made documents from the student profile. You can rename them or switch to another one. Each is used once."
          {...acc.props('Fixed Documents')}
          items={fixedDocuments.map(([l, i]) => ({
            label: l,
            node: used(l) ? (
              <div className="w-full h-12 px-3 rounded-xl border border-primary-100 bg-grey-50 flex items-center gap-2 text-sm font-medium text-grey-500" aria-disabled="true" data-added>
                <span className="opacity-60"><Icon name={`v:${i}`} size={20} /></span><span className="flex-1">{l}</span>
                <span className="pill !h-5 !px-2 !text-[11px] bg-green-100 text-green-700">Added</span>
              </div>
            ) : <AddRow icon={`v:${i}`} label={l} onClick={() => onAddFixed?.(l)} />,
          }))}
        />
      </div>
    </div>
  );
}
