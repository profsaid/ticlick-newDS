import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Switch } from '@/components/atoms/Switch';
import { AddRow } from '@/components/molecules/AddRow';
import { CardClosed } from '@/components/molecules/CardClosed';
import { FileChip } from '@/components/molecules/FileChip';
import { DOC_FORMATS, docFormat, formatInfo } from '@/utils/docFormats';
import { CollapsiblePanel, ListPanel, usePanelAccordion } from '@/components/molecules/CollapsiblePanel';
import { LINKED_DOCUMENTS } from '@/components/organisms/ApplicationBuilder/builderData';
import { FixedTag } from './FixedTag';

export { FixedTag } from './FixedTag';
export { LINKED_DOCUMENTS } from '@/components/organisms/ApplicationBuilder/builderData';

export { DOC_FORMATS, docFormat, formatInfo, fileMatchesFormat } from '@/utils/docFormats';

/** The side panels of this step form one single-open group (prototype `PGROUP.docs`); "Custom Documents" is open first. */
export const DOC_PANELS = ['Custom Documents', 'Fixed Documents'] as const;

export interface BuilderDocument {
  id: string;
  /** Name students see. */
  name: string;
  /** Custom document: its file format (`Image`, `Video`, `Document`, `Any Document`). Not used by a fixed document. */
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
  /** Remove the attached file. */
  onRemoveFile?: (index: number) => void;
  /** "Preview": the document request as the student sees it. */
  onPreview?: (index: number) => void;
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
  onSelect, onName, onNote, onToggleNote, onTypeClick, onFile, onRemoveFile, onPreview, onDelete, onDuplicate, onRequired, onAddCustom, onAddFixed,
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
          const fmt = docFormat(d.type);
          const ico = fx ? `v:${fixedDocuments.find((x) => x[0] === d.sysName)?.[1] ?? 'file'}` : `vx:${(formats.find((x) => x[0] === fmt) ?? formats[0])[1]}`;
          const label = fx ? d.sysName : fmt;
          if (!on) {
            return (
              <CardClosed
                key={d.id} data-key={d.id} data-drag="doc" data-idx={i} data-qk={d.id} spacing="" onOpen={() => onSelect?.(i)}
                aria={`Edit document ${d.name || d.sysName || 'Untitled document'}`} name={d.name} placeholder="Untitled document" required={d.required}
                tags={fx ? <FixedTag title="Ready-made document linked to the student profile" /> : null}
                typeLabel={label} typeIcon={<Icon name={ico} size={18} color="var(--c-primary-1000)" />}
                subs={[fx && d.name !== d.sysName ? `System name: ${d.sysName}` : '']}
              />
            );
          }
          return (
            <div key={d.id} data-key={d.id} className="wcard p-4 transition qsel" draggable data-drag="doc" data-idx={i} data-qk={d.id} onClick={() => onSelect?.(i)}>
              <div className="flex justify-center -mt-1 mb-2 cursor-grab relative"><Icon name="v:drag" size={16} color="var(--c-primary-300)" /></div>
              <div className="flex gap-4">
                <div className="flex-1 min-w-0">
                  <div className="fl">
                    <label>Document name (shown to students)</label>
                    <div className="fl-box flex items-center gap-2 !px-3">
                      <input className="flex-1 min-w-0 bg-transparent outline-none text-sm !h-auto" autoComplete="off" value={d.name} placeholder={fx ? d.sysName : 'e.g. Signed agreement'} aria-label="Document name" onChange={(e) => onName?.(i, e.target.value)} />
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
                  <span className="flex-1 min-w-0 text-left flex flex-col"><span className="truncate">{label}</span></span>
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
                <div className="mt-3" onClick={(e) => e.stopPropagation()}>
                  <FileChip name={d.file} accept={formatInfo(d.type).accept} onFile={(f) => onFile?.(i, f)} onRemove={() => onRemoveFile?.(i)} />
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
                      {act('Preview', 'vx:mobile', () => onPreview?.(i))}<Sep />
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
          {formats.map(([l, i]) => <AddRow key={l} icon={`vx:${i}`} label={<>{l} <span className="text-xs font-normal text-grey-600">· {formatInfo(l).formats}</span></>} onClick={() => onAddCustom?.(l)} />)}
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
