import { DocumentsBuilder } from '@/components/organisms/DocumentsBuilder';
import { toast } from '@crm/shared/toast/toast';
import { confirmDel, reveal } from './AppBuilderPane';
import { docsApi, DOC_TYPES, storeOf, useCore, useWiz, type BuilderSlice, type Ctx } from './wizardStore';
import type { WizardUi } from './useWizardUi';

/** Documents step of the program wizard (`ctx="wiz"`) and of the core application (`ctx="core"`): `selDoc`, `docType`, `addDoc`, `addLinkedDoc`, `delDoc`, `dupDoc`, `toggleDocReq`. */
export function DocsBuilderPane({ ctx, ui }: { ctx: Ctx; ui: WizardUi }) {
  const wiz = useWiz();
  const core = useCore();
  const st: BuilderSlice = ctx === 'wiz' ? wiz : core;
  const focusAt = (i: number) => { const d = storeOf(ctx).get().docs[i]; if (d) reveal(`[data-key="${d.id}"]`); };
  return (
    <DocumentsBuilder
      documents={st.docs}
      selected={st.docSel}
      onSelect={(i) => docsApi.select(ctx, i)}
      onName={(i, name) => docsApi.patch(ctx, i, { name })}
      onTypeClick={(i) => ui.openMenu(DOC_TYPES, (v) => docsApi.patch(ctx, i, { type: v }), { current: st.docs[i]?.type, fit: true })}
      onDelete={(i) => confirmDel(ctx, `"${st.docs[i].name || 'this document'}"`, (w) => { w.docs.splice(i, 1); w.docSel = Math.min(w.docSel, w.docs.length - 1); })}
      onDuplicate={(i) => { docsApi.duplicate(ctx, i); focusAt(i + 1); }}
      onRequired={(i, on) => docsApi.patch(ctx, i, { required: on })}
      onAddCustom={() => { docsApi.add(ctx); focusAt(storeOf(ctx).get().docs.length - 1); }}
      onAddFixed={(name) => { docsApi.addFixed(ctx, name); toast(`${name} added`); focusAt(storeOf(ctx).get().docs.length - 1); }}
    />
  );
}
