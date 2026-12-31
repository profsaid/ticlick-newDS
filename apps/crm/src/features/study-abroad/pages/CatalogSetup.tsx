// Page `CatalogSetup` — `#sa/catalog`. One component per state; ../routes.ts says which one each route renders.
import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Button } from '@/components/atoms/Button';
import { ConfirmDialog } from '@/components/molecules/ConfirmDialog';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { SaDataTable, type SaColumn, type SaFilter } from '@/components/study-abroad/SaDataTable';
import { SaSelect } from '@/components/study-abroad/SaSelect';
import { SaEmptyState } from '@/components/study-abroad/SaEmptyState';
import { AddSchoolMenu, AddSchoolsDrawer } from '@/components/study-abroad/AddSchoolMenu';
import { TEMPLATE_CSV } from '@/components/study-abroad/AddSchoolMenu/AddSchoolsDrawer';
import { copyText } from './saUi';
import { VIS_ICON } from '@/components/study-abroad/VisibilityStep';
import { SaFlag } from '@/components/study-abroad/_shared/SaFlag';
import { SaIcon } from '@/components/study-abroad/_shared/SaIcon';
import { SaLogo } from '@/components/study-abroad/_shared/SaLogo';
import { SCHOOL, VISIBILITY, d, fmtDate, plural, programsOf, type School } from '@/components/study-abroad/_shared/saData';
import { SaGate, type SaPreset } from '../finder/SaGate';
import { act, addSchools, useSaApp } from '../finder/store';
import { VIS_LABEL, catalogRows, matchSchool, type CatalogRow } from '../finder/catalog';

const openSchool = (id: string, tab?: string) => act.openSchool(id, tab);

/** The "more" button of a row and its menu: open agreement, change visibility, remove. */
function RowMenu({ row, onRemove }: { row: CatalogRow; onRemove: () => void }) {
  const [el, setEl] = useState<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(false);
  const others = VISIBILITY.filter((v) => v !== row.vis);
  const items = ['Open agreement', ...others.map((v) => 'Visible in ' + VIS_LABEL[v]), { label: 'Remove from catalog', icon: 'v:trash', danger: true }];
  const pick = (label: string) => {
    if (label === 'Open agreement') openSchool(row.id, 'agreement');
    else if (label === 'Remove from catalog') onRemove();
    else { const v = others.find((x) => 'Visible in ' + VIS_LABEL[x] === label); if (v) { act.setVisibility([row.id], v); act.toast(row.school.short + ' is now visible in ' + VIS_LABEL[v] + '.'); } }
  };
  return (
    <>
      <button type="button" ref={setEl} aria-label="More actions" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}><SaIcon name="outline/more" size={20} /></button>
      <DropdownMenu anchor={el} open={open} right items={items} onPick={pick} onClose={() => setOpen(false)} />
    </>
  );
}

function Catalog() {
  const s = useSaApp();
  const rows = catalogRows(s);
  const [confirm, setConfirm] = useState<string[] | null>(null);
  const [drawer, setDrawer] = useState<'upload' | 'web' | null>(null);
  const [url, setUrl] = useState('');
  const [urlErr, setUrlErr] = useState('');
  const [found, setFound] = useState<School | null>(null);
  const [file, setFile] = useState('');
  const [sheet, setSheet] = useState<{ n: string; s: School | undefined }[] | null>(null);
  const [pick, setPick] = useState<string[]>([]);
  const [fileErr, setFileErr] = useState('');
  useEffect(() => { if (!drawer) { setFile(''); setSheet(null); setFileErr(''); setUrl(''); setUrlErr(''); setFound(null); } }, [drawer]);
  const pickable = () => Array.from(new Set((sheet ?? []).filter((o) => o.s && !s.catalog[o.s.id]).map((o) => o.s!.id)));
  const readFile = async (f: File) => {
    setFile(f.name); setFileErr(''); setSheet(null);
    /* the prototype loads an Excel reader from a CDN; without it, it asks for CSV (its own message) */
    if (/\.xlsx?$|\.xlsm$/i.test(f.name)) { setFileErr('Excel reader could not load. Save the sheet as CSV and try again.'); return; }
    if (!/\.csv$/i.test(f.name)) { setFileErr('Only XLSX, XLS or CSV files are supported.'); return; }
    try {
      const rows = parseCSV(await f.text());
      if (!rows.length) { setFileErr('This file has no rows.'); return; }
      let col = rows[0].map((h) => h.toLowerCase()).findIndex((h) => /school|university|institution|name/.test(h));
      const hasHead = col > -1;
      if (col < 0) col = 0;
      const out = rows.slice(hasHead ? 1 : 0).map((r) => (r[col] || '').trim()).filter(Boolean).map((n) => ({ n, s: matchSchool(n) }));
      setSheet(out);
      setPick(Array.from(new Set(out.filter((o) => o.s && !s.catalog[o.s.id]).map((o) => o.s!.id))));
    } catch { setFileErr('We could not read this file.'); }
  };
  const importRows = () => { const n = addSchools(pick, 'Uploaded'); setDrawer(null); act.toast(n + ' school' + (n === 1 ? '' : 's') + ' added from ' + file + '.'); };

  const lookup = () => {
    const v = url.trim();
    setFound(null);
    if (!/^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/.*)?$/i.test(v)) { setUrlErr('Enter a valid website, e.g. https://www.tum.de'); return; }
    const m = matchSchool(v);
    if (!m) { setUrlErr('No school with this website is in the Ticlick database yet. Check the link, or ask the data team to add it.'); return; }
    setUrlErr(''); setFound(m);
  };
  const submit = () => {
    if (!found) { lookup(); return; }
    addSchools([found.id], 'Imported'); setDrawer(null); act.toast(found.name + ' added to your catalog.');
  };

  const cols: SaColumn<CatalogRow>[] = [
    { key: 'name', label: 'School', width: 280, render: (r) => <span className="row g8"><SaLogo school={r.school} size={24} className="logoS" /><span className="ell">{r.name}</span></span> },
    { key: 'country', label: 'Country', width: 150, render: (r) => <span className="row g6"><SaFlag code={r.school.country} size={18} />{r.country}</span> },
    { key: 'city', label: 'City', width: 120 },
    { key: 'programs', label: 'Programs', width: 110, sort: (r) => r.programs },
    { key: 'vis', label: 'Visibility', width: 140, text: (r) => VIS_LABEL[r.vis] },
    { key: 'src', label: 'Source', width: 110 },
    { key: 'comm', label: 'Commission', width: 120, sort: (r) => parseFloat(r.comm) || -1 },
    { key: 'ag', label: 'Agreement Deadline', width: 190, text: (r) => r.ag.text, sort: (r) => r.ag.sort, render: (r) => <span className={r.ag.expired ? 'txt-err' : r.ag.soon ? 'txt-warn' : undefined}>{r.ag.text}</span> },
    { key: 'part', label: 'Participants', width: 120, sort: (r) => r.part },
    { key: 'fee', label: 'Annual Tuition Fees', width: 190, sort: (r) => r.feeSort },
    { key: 'upd', label: 'Data Update', width: 140, text: (r) => fmtDate(r.upd), sort: (r) => d(r.upd).getTime() },
    {
      key: '_a', label: 'Actions', width: 96, sortable: false,
      render: (r) => (
        <span className="acts" onClick={(e) => e.stopPropagation()}>
          <button type="button" aria-label="View school" data-tip="View" onClick={() => openSchool(r.id)}><SaIcon name="twotone/eye" size={20} /></button>
          <RowMenu row={r} onRemove={() => setConfirm([r.id])} />
        </span>
      ),
    },
  ];
  const filters: SaFilter<CatalogRow>[] = [
    { key: 'country', label: 'Country', options: Array.from(new Set(rows.map((r) => r.country))).sort(), get: (r) => r.country },
    { key: 'vis', label: 'Visibility', options: VISIBILITY.map((v) => ({ value: v, label: VIS_LABEL[v] })), get: (r) => r.vis },
    { key: 'src', label: 'Source', options: ['Linked', 'Uploaded', 'Imported'], get: (r) => r.src },
  ];

  const tools = (
    <>
      <Button size="40" variant="white" className="btn-orange" onClick={() => act.go('finder')}><SaIcon name="twotone/global-search" size={20} color="var(--c-secondary-1000)" />Program Finder</Button>
      {rows.length > 0 && <Button size="40" variant="white" className="btn-orange" onClick={() => act.setupStart()}><SaIcon name="twotone/menu-board" size={20} color="var(--c-secondary-1000)" />Catalog Setup</Button>}
      <AddMenu onPick={(w) => (w === 'database' ? act.setupStart() : setDrawer(w))} />
    </>
  );
  const empty = (
    <SaEmptyState title="Set up your schools catalog" text="Choose the schools your agency works with. Counsellors will be able to search their programs and send proposals to students.">
      <Button onClick={() => act.setupStart()}><SaIcon name="linear/menu-board" size={20} color="var(--c-white)" />Choose from Ticlick database</Button>
      <span className="or">And / or</span>
      <Button className="btn-s2" variant="white" onClick={() => setDrawer('upload')}><SaIcon name="linear/document-upload" size={20} color="var(--c-primary-1000)" />Upload partners list (Excel)</Button>
      <Button variant="text" iconRight="v:download" onClick={() => setDrawer('upload')}>Download Template First</Button>
      <button type="button" className="link row g4" data-proto-skip="1" onClick={() => { act.loadSample(); act.toast('Sample catalog loaded (prototype shortcut)'); }}>Skip setup — load sample catalog (prototype only)</button>
    </SaEmptyState>
  );

  return (
    <div className="page tblpage">
      <SaDataTable<CatalogRow>
        columns={cols} rows={rows} minWidth={1620} onRowClick={(r) => openSchool(r.id)} toolbarRight={tools} empty={empty} filters={filters} initialSort={{ key: 'name', dir: 'asc' }}
        bulk={(sel, clear) => (
          <>
            <SaSelect
              variant="chip" placeholder="Set visibility" icon="outline/global" value="" searchable={false}
              options={VISIBILITY.map((v) => ({ value: v, label: VIS_LABEL[v], icon: VIS_ICON[v] }))}
              onChange={(v) => { act.setVisibility(sel, v); act.toast(sel.length + ' schools now visible in ' + VIS_LABEL[v] + '.'); clear(); }}
            />
            <button type="button" className="cv danger" onClick={() => setConfirm(sel)}><SaIcon name="twotone/trash" size={20} />Remove</button>
          </>
        )}
      />
      {confirm && (
        <ConfirmDialog
          destructive title="Remove from catalog?" confirmLabel="Remove" onCancel={() => setConfirm(null)}
          onConfirm={() => { act.removeSchools(confirm); act.toast(confirm.length + ' school' + (confirm.length > 1 ? 's' : '') + ' removed from your catalog.', 'info'); setConfirm(null); }}
        >
          {confirm.length === 1
            ? SCHOOL[confirm[0]].name + ' and its ' + plural(programsOf(confirm[0]).length, 'program') + ' will no longer appear in Program Finder. Agreement data is kept.'
            : confirm.length + ' schools and their programs will no longer appear in Program Finder. Agreement data is kept.'}
        </ConfirmDialog>
      )}
      {drawer && (
        <AddSchoolsDrawer
          tab={drawer} onTab={(t) => setDrawer(t)} onClose={() => setDrawer(null)} url={url} urlError={urlErr} found={found} foundPrograms={found ? programsOf(found.id).length : 0}
          alreadyAdded={!!found && !!s.catalog[found.id]} onUrl={(v) => { setUrl(v); setUrlErr(''); setFound(null); }} onSubmit={drawer === 'upload' ? importRows : submit}
          fileName={file || undefined} error={fileErr} onFile={(f) => void readFile(f)} onCopyTemplate={() => copyText(TEMPLATE_CSV, 'Template copied. Paste it into Excel or Google Sheets.')}
          rows={sheet?.map((o) => ({ name: o.n, school: o.s ?? null, picked: !!o.s && pick.includes(o.s.id), inCatalog: !!o.s && !!s.catalog[o.s.id] }))}
          onPickRow={(i) => { const id = sheet?.[i].s?.id; if (id) setPick((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])); }}
          onToggleAll={() => setPick(pick.length ? [] : pickable())}
        />
      )}
    </div>
  );
}

/** The prototype's CSV reader (`parseCSV`): commas or semicolons, quoted cells, blank lines dropped. */
function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',' || ch === ';') { row.push(cur); cur = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
    else cur += ch;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim()));
}

/** "Add School" with its three ways. */
function AddMenu({ onPick }: { onPick: (way: 'database' | 'upload' | 'web') => void }) {
  const [open, setOpen] = useState(false);
  return <AddSchoolMenu size="40" open={open} onToggle={() => setOpen(!open)} onPick={(w) => { setOpen(false); onPick(w); }} />;
}

/** `#sa/catalog` — Catalog Setup: the schools the agency works with, in a table with filters, bulk visibility and remove. */
export const Default = ({ preset, screen }: { preset?: SaPreset; screen?: string } = {}) => <SaGate screen={screen} route="sa/catalog" what="Catalog Setup" preset={preset}><Catalog /></SaGate>;

/** The page at its address: `#sa/catalog` or `#sa/catalog/<screen>`. */
export const Routed = () => <Default screen={useParams().screen ?? 'schools'} />;
