import type { ReactNode } from 'react';
import { Button } from '@/components/atoms/Button';
import { Checkbox } from '@/components/atoms/Checkbox';
import { TextInput } from '@/components/atoms/TextInput';
import { Drawer } from '@/components/molecules/Drawer';
import { FileDropzone } from '@/components/molecules/FileDropzone';
import { Tabs } from '@/components/molecules/Tabs';
import { FreshnessTag } from '../FreshnessTag';
import { SaFlag } from '../_shared/SaFlag';
import { SaIcon } from '../_shared/SaIcon';
import { SaLogo } from '../_shared/SaLogo';
import { COUNTRIES, fmtDate, plural, type School } from '../_shared/saData';
import '../_shared/sa-base.css';
import './AddSchoolMenu.css';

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
  tab, onTab, open = true, onClose, fileName, rows, error, busy, onPickRow, onToggleAll, url = '', urlError, found, foundPrograms = 0, alreadyAdded, onUrl, onSubmit, inline,
}: AddSchoolsDrawerProps) {
  const web = tab === 'web';
  const picked = (rows ?? []).filter((r) => r.picked).length;
  const footer = (
    <div className="flex gap-3">
      {web ? (found
        ? <Button disabled={alreadyAdded} onClick={onSubmit}>{alreadyAdded ? 'Already in catalog' : 'Add to catalog'}</Button>
        : <Button disabled={!url.trim()} onClick={onSubmit}>Get Details</Button>)
        : <Button disabled={!picked} onClick={onSubmit}>Import{picked ? ' ' + picked : ''}</Button>}
      <Button variant="white" onClick={onClose}>Cancel</Button>
    </div>
  );
  return (
    <Drawer title="Add Schools" open={open} onClose={onClose} inline={inline} width={600} footer={footer} bodyClassName="px-0 py-0">
      <Tabs tabs={[{ label: 'Upload File', value: 'upload' }, { label: 'Import From Website', value: 'web' }]} value={tab} onChange={(v) => onTab?.(v as 'upload' | 'web')} />
      <div className="sa-root p-5">
        {web ? (
          <div className="col g16">
            <div className="col g4">
              <label className="lbl14" htmlFor="sa-url">School website link</label>
              <TextInput id="sa-url" value={url} readOnly={!onUrl} onChange={onUrl ? (e) => onUrl(e.target.value) : undefined} onKeyDown={onUrl ? (e) => { if (e.key === 'Enter') onSubmit?.(); } : undefined} placeholder="e.g. https://www.tum.de" error={!!urlError} />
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
              <button type="button" className="link row g4">Download Template First<SaIcon name="twotone/document-download" size={16} color="var(--c-primary-1000)" /></button>
            </div>
            <FileDropzone variant="document" file={fileName ? { name: fileName, size: 2048 } : null} />
            <span className="mut t12">Only support XLSX, XLS or CSV · up to 10 MB</span>
            {busy && <div className="row g8 mut">Reading file…</div>}
            {error && <div className="ferr" role="alert">{error}</div>}
            {rows && (
              <div className="col g8">
                <div className="row jsb">
                  <b className="t14">{rows.filter((r) => r.school).length} of {rows.length} rows matched</b>
                  <button type="button" className="link" onClick={onToggleAll}>{picked ? 'Unselect all' : 'Select all'}</button>
                </div>
                {rows.map((r, i) => r.school ? (
                  <div key={i} className="mrow">
                    <label className="row g8">
                      <Checkbox checked={!!r.picked} disabled={r.inCatalog} onChange={() => onPickRow?.(i)} />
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
      </div>
    </Drawer>
  );
}
