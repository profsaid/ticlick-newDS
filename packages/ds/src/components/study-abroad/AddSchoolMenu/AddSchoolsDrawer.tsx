import { useState, type ReactNode } from 'react';
import { SaModal } from '../AgreementDrawer/SaModal';
import { Button } from '@/components/atoms/Button';
import { FreshnessTag } from '../FreshnessTag';
import { SaFlag } from '../_shared/SaFlag';
import { SaIcon } from '../_shared/SaIcon';
import { SaLogo } from '../_shared/SaLogo';
import { COUNTRIES, fmtDate, plural, type School } from '../_shared/saData';
import '../_shared/sa-base.css';
import '../_shared/sa-screens.css';
import './AddSchoolMenu.css';

/** The partners list template the dialog shows and copies. */
export const TEMPLATE_CSV = 'School name,Website,Country,Commission %,Agreement end\nTechnical University of Munich,tum.de,Germany,15,2028-01-31\nUniversity of Leeds,leeds.ac.uk,United Kingdom,12,2027-08-31';

export interface UploadRow {
  /** Name typed in the sheet. */
  name: string;
  /** Matched school, or `null` when it is not in the Ticlick database. */
  school: School | null;
  /** The school is already in the agency catalog. */
  inCatalog?: boolean;
  /** Ticked for import. */
  picked?: boolean;
}

export interface AddSchoolsDrawerProps {
  /** Which tab is open. */
  tab: 'upload' | 'web';
  /** Called with the other tab. */
  onTab?: (tab: 'upload' | 'web') => void;
  /** Shown or hidden. */
  open?: boolean;
  /** Called by Cancel and the close button. */
  onClose?: () => void;
  /** Upload tab: file name chosen, parsed rows, error and busy flag. */
  fileName?: string;
  rows?: UploadRow[];
  error?: string;
  busy?: boolean;
  /** A file was chosen or dropped. */
  onFile?: (file: File) => void;
  /** "Copy as CSV" of the template dialog. */
  onCopyTemplate?: () => void;
  /** Called when a row's checkbox changes and by "Select all / Unselect all". */
  onPickRow?: (index: number) => void;
  onToggleAll?: () => void;
  /** Web tab: link typed, error under it and the school found. */
  url?: string;
  urlError?: string;
  found?: School | null;
  /** Number of programs of the found school. */
  foundPrograms?: number;
  /** The found school is already in the catalog: the button reads "Already in catalog" and is disabled. */
  alreadyAdded?: boolean;
  /** Called with the text typed in the link field. Without it the field is read-only (stories). */
  onUrl?: (value: string) => void;
  /** Called by "Import" / "Get Details" / "Add to catalog". */
  onSubmit?: () => void;
  /** Draw inside the story frame instead of over the page. */
  inline?: boolean;
  children?: ReactNode;
}

/** Drawer "Add Schools": upload an Excel list or import a school from its website (`AddSchoolsDrawer`). */
export function AddSchoolsDrawer({
  tab, onTab, open = true, onClose, fileName, rows, error, busy, onPickRow, onToggleAll, onFile, onCopyTemplate, url = '', urlError, found, foundPrograms = 0, alreadyAdded, onUrl, onSubmit, inline,
}: AddSchoolsDrawerProps) {
  const web = tab === 'web';
  const picked = (rows ?? []).filter((r) => r.picked).length;
  const [tpl, setTpl] = useState(false);
  const [over, setOver] = useState(false);
  const footer = (
    <>
      {web ? (found
        ? <Button className="btn-primary" disabled={alreadyAdded} onClick={onSubmit}>{alreadyAdded ? 'Already in catalog' : 'Add to catalog'}</Button>
        : <Button className="btn-primary" disabled={!url.trim()} onClick={onSubmit}>Get Details</Button>)
        : <Button className="btn-primary" disabled={!picked} onClick={onSubmit}>Import{picked ? ' ' + picked : ''}</Button>}
      <Button variant="white" className="btn-s1" onClick={onClose}>Cancel</Button>
    </>
  );
  if (!open) return null;
  const [head, ...sample] = TEMPLATE_CSV.split('\n');
  return (
    <div className="sa-screens">
      <SaModal title="Add Schools" drawer onClose={tpl ? () => setTpl(false) : onClose ?? (() => undefined)} width={600} inline={inline} footer={footer}>
        <div className="ptabs flush" role="tablist">
          {([['upload', 'Upload File'], ['web', 'Import From Website']] as const).map(([v, label]) => (
            <button type="button" key={v} role="tab" aria-selected={tab === v} className={tab === v ? 'ptab on' : 'ptab'} onClick={() => onTab?.(v)}>{label}</button>
          ))}
        </div>
        {web ? (
          <div className="col g16">
            <div className="fld">
              <label htmlFor="sa-url">School website link</label>
              <div className={urlError ? 'inp err' : 'inp'}><SaIcon name="linear/link" size={20} color="var(--c-grey-600)" />
                <input id="sa-url" type="text" autoFocus={!inline} value={url} readOnly={!onUrl} onChange={(e) => onUrl?.(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') onSubmit?.(); }} placeholder="e.g. https://www.tum.de" aria-invalid={urlError ? true : undefined} />
              </div>
              {urlError ? <span className="ferr" role="alert">{urlError}</span> : <span className="fhelp">Paste a school’s website and we’ll match it to the Ticlick database so you can review the details.</span>}
            </div>
            {found && (
              <div className="card2 col g12">
                <div className="row g12">
                  <span className="lgbox"><SaLogo school={found} size={36} /></span>
                  <div className="col f1"><b className="t16">{found.name}</b><span className="mut">{found.city}, {COUNTRIES[found.country].name} · {plural(foundPrograms, 'program')}</span></div>
                  <SaFlag code={found.country} size={28} />
                </div>
                <FreshnessTag date={found.verified} label={'Last verified ' + fmtDate(found.verified)} />
              </div>
            )}
          </div>
        ) : (
          <div className="col g8">
            <div className="row jsb">
              <span className="lbl14">Partners Excel file</span>
              <button type="button" className="link row g4" onClick={() => setTpl(true)}>Download Template First<SaIcon name="twotone/document-download" size={16} color="var(--c-primary-1000)" /></button>
            </div>
            <label className={over ? 'drop over' : 'drop'} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files[0]; if (f) onFile?.(f); }}>
              <SaIcon name="cloud-up" size={40} color="var(--c-grey-800)" />
              {fileName
                ? <><span className="t"><b>{fileName}</b> selected</span><span className="s">Click or drop to choose a different file</span></>
                : <><span className="t"><b>Click to upload</b> or drag and drop</span><span className="s">Only support XLSX, XLS or CSV · up to 10 MB</span></>}
              <input type="file" accept=".xlsx,.xls,.xlsm,.csv" className="sr" onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile?.(f); e.target.value = ''; }} />
            </label>
            {busy && <div className="row g8 mut">Reading file…</div>}
            {error && <div className="alert alert-error" role="alert"><SaIcon name="outline/danger" size={24} /><div className="f1">{error}</div></div>}
            {rows && (
              <div className="col g8">
                <div className="row jsb">
                  <b className="t14">{rows.filter((r) => r.school).length} of {rows.length} rows matched</b>
                  <button type="button" className="link" onClick={onToggleAll}>{picked ? 'Unselect all' : 'Select all'}</button>
                </div>
                {rows.map((r, i) => r.school ? (
                  <div key={i} className="mrow">
                    <label className={r.inCatalog ? 'cb dis' : 'cb'}>
                      <input type="checkbox" className="sr" checked={!!r.picked} disabled={r.inCatalog} onChange={() => onPickRow?.(i)} />
                      <span className={r.picked ? 'ck on' : 'ck'}><SaIcon name={r.picked ? 'checkbox-on' : 'checkbox'} size={16} /></span>
                      <span className="row g8"><SaLogo school={r.school} size={24} /><span className="col"><span>{r.school.name}</span><span className="ohint">{r.inCatalog ? 'Already in your catalog' : 'Matched “' + r.name + '”'}</span></span></span>
                    </label>
                  </div>
                ) : (
                  <div key={i} className="mrow nomatch"><SaIcon name="outline/danger" size={18} color="var(--c-yellow-600)" /><span>“{r.name}” — not in the Ticlick database</span></div>
                ))}
              </div>
            )}
          </div>
        )}
      </SaModal>
      {tpl && (
        <SaModal title="Partners list template" subtitle="Use these columns. Only “School name” is required." width={560} onClose={() => setTpl(false)} inline={inline}
          footer={<><Button variant="white" className="btn-s1" onClick={() => setTpl(false)}>Close</Button><Button onClick={onCopyTemplate}><SaIcon name="linear/copy" size={20} color="var(--c-white)" />Copy as CSV</Button></>}>
          <div className="mtable tscroll"><table>
            <thead><tr>{head.split(',').map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>{sample.map((r, i) => <tr key={i}>{r.split(',').map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
          </table></div>
        </SaModal>
      )}
    </div>
  );
}
