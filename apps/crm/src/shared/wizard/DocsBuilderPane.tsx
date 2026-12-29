import { useState } from 'react';
import { DocumentsBuilder, DOC_FORMATS, docFormat, fileMatchesFormat, formatInfo, LINKED_DOCUMENTS } from '@/components/organisms/DocumentsBuilder';
import { DocumentPreview } from '@/components/organisms/StudentPreview';
import type { DropdownItem } from '@/components/molecules/DropdownMenu';
import { Icon } from '@/components/atoms/Icon';
import { removedToast, toast } from '@crm/shared/toast/toast';
import { confirmDel, reveal } from './AppBuilderPane';
import { docsApi, docUsed, setPane, storeOf, useCore, usePane, useWiz, type BuilderSlice, type Ctx } from './wizardStore';
import type { WizardUi } from './useWizardUi';

/** Documents step of the program wizard (`ctx="wiz"`) and of the core application (`ctx="core"`): `selDoc`, `docType`, `docNote`, `addDoc`, `addLinkedDoc`, `delDoc`, `dupDoc`, `toggleDocReq`. */
export function DocsBuilderPane({ ctx, ui }: { ctx: Ctx; ui: WizardUi }) {
  const wiz = useWiz();
  const core = useCore();
  const panel = usePane('docs');
  const st: BuilderSlice = ctx === 'wiz' ? wiz : core;
  const [preview, setPreview] = useState<number | null>(null);
  const focusAt = (id: string) => reveal(`[data-key="${id}"]`);
  /** A custom document opens its 4 formats (with icon); a fixed one the 21 fixed documents — the ones already used are greyed out ("Added"). */
  const onTypeClick = (i: number) => {
    const d = st.docs[i];
    if (!d) return;
    if (!d.fixed) {
      ui.openMenu(DOC_FORMATS.map(([label, ico]) => ({ label, sub: formatInfo(label).formats, svg: <Icon name={`vx:${ico}`} size={18} color="var(--c-primary-1000)" /> })) as DropdownItem[], (v) => {
        const drop = !!d.file && !fileMatchesFormat(v, d.file);
        if (drop) toast(`The attached file was removed: it isn’t a ${v.toLowerCase()} format`);
        docsApi.patch(ctx, i, drop ? { type: v, file: '' } : { type: v });
      }, { current: docFormat(d.type), fit: true });
      return;
    }
    ui.openMenu(
      LINKED_DOCUMENTS.map(([label, icon]) => (docUsed(st.docs, label, d.id) ? { label, icon: `v:${icon}`, disabled: true, badge: 'Added', tip: 'Already in this application' } : { label, icon: `v:${icon}` })),
      (v) => docsApi.switchFixed(ctx, i, v),
      { current: d.sysName, fit: true, search: true },
    );
  };
  return (
    <>
    <DocumentsBuilder
      documents={st.docs}
      selected={st.docSel}
      panelOpen={panel}
      onPanelOpen={(t) => setPane('docs', t)}
      onSelect={(i) => docsApi.select(ctx, i)}
      onName={(i, name) => docsApi.patch(ctx, i, { name })}
      onNote={(i, note) => docsApi.patch(ctx, i, { note })}
      onToggleNote={(i) => { docsApi.toggleNote(ctx, i); const d = storeOf(ctx).get().docs[i]; if (d?.noteOpen) reveal(`[data-key="${d.id}"]`, 'input[placeholder^="Helper"]'); }}
      onTypeClick={onTypeClick}
      onFile={(i, f) => {
        const d = st.docs[i];
        if (f.size > 10485760) { toast('The file is larger than 10 MB'); return; }
        if (!fileMatchesFormat(d.type, f.name)) { toast(`${docFormat(d.type)} accepts ${formatInfo(d.type).formats}`); return; }
        docsApi.patch(ctx, i, { file: f.name });
        toast('File attached');
      }}
      onRemoveFile={(i) => { const file = st.docs[i].file; docsApi.patch(ctx, i, { file: '' }); removedToast('File removed', () => docsApi.patch(ctx, i, { file })); }}
      onPreview={setPreview}
      onDelete={(i) => confirmDel(ctx, `"${st.docs[i].name || 'this document'}"`, (w) => { w.docs.splice(i, 1); w.docSel = Math.min(w.docSel, w.docs.length - 1); })}
      onDuplicate={(i) => { focusAt(docsApi.duplicate(ctx, i)); }}
      onRequired={(i, on) => docsApi.patch(ctx, i, { required: on })}
      onAddCustom={(fmt) => { focusAt(docsApi.add(ctx, fmt)); }}
      onAddFixed={(name) => {
        const id = docsApi.addFixed(ctx, name);
        if (!id) { toast(`${name} is already added`); return; }
        toast(`${name} added`);
        focusAt(id);
      }}
    />
    {preview !== null && st.docs[preview] ? <DocumentPreview document={st.docs[preview]} onClose={() => setPreview(null)} /> : null}
    </>
  );
}
