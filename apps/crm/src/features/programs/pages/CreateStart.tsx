// Page `CreateStart` — `#create/start`: how to start a new Exchange program (prototype `pgStart`).
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { WizardPage } from '@/components/templates/WizardPage';
import { DrawerDialog } from '@/components/organisms/DrawerDialog';
import { ProgramTemplates, TemplatePreview } from '@/components/organisms/ProgramTemplates';
import { removedToast, toast } from '@crm/shared/toast/toast';
import { useWizardUi } from '@crm/shared/wizard/useWizardUi';
import { TemplateNameDialog } from '@crm/shared/wizard/TemplateDialogs';
import {
  deleteTemplate, findTemplate, renameTemplate, retryTemplates, setTemplateQuery, settleTemplates, startProgram, templateCard, templatePreview, useTemplates,
  type ProgramTemplate,
} from '@crm/shared/wizard/templates';

/** `#create/start` — Blank program, My templates, Ticlick templates. Preview opens a right drawer; ⋮ on your own: Rename, Delete (Undo). */
export const Default = () => {
  const go = useNavigate();
  const ui = useWizardUi();
  const { status, list, query } = useTemplates();
  const [view, setView] = useState<ProgramTemplate | null>(null);
  const [rename, setRename] = useState<ProgramTemplate | null>(null);
  useEffect(() => settleTemplates(), [status]);
  const begin = (t: ProgramTemplate | null) => { setView(null); startProgram(t); go('/create/info'); if (t) toast(`"${t.name}" applied. You can change everything.`); };
  return (
    <>
      <WizardPage route="create/start" wizard={{ title: 'New Exchange Program', onBack: () => go('/programs'), footer: null }}>
        <div {...ui.wrapProps}>
          <ProgramTemplates
            status={status} templates={list.map(templateCard)} query={query}
            onQuery={setTemplateQuery} onClearSearch={() => setTemplateQuery('')} onRetry={retryTemplates} onBlank={() => begin(null)}
            onPreview={(c) => setView(findTemplate(c.id) ?? null)} onUse={(c) => begin(findTemplate(c.id) ?? null)}
            onMore={(c, anchor) => {
              const t = findTemplate(c.id);
              if (!t) return;
              ui.openMenu([{ label: 'Rename', icon: 'v:edit' }, { label: 'Delete', icon: 'v:trash', danger: true }], (v) => {
                if (v === 'Rename') { setTimeout(() => setRename(t)); return; }
                const undo = deleteTemplate(t.id);
                removedToast('Template deleted', undo);
              }, { right: true });
              void anchor;
            }}
          />
        </div>
      </WizardPage>
      {ui.node}
      {view ? (
        <DrawerDialog title={view.name} onClose={() => setView(null)} actions={[{ label: 'Close', onClick: () => setView(null) }, { label: 'Use template', variant: 'primary', onClick: () => begin(view) }]}>
          <TemplatePreview {...templatePreview(view)} />
        </DrawerDialog>
      ) : null}
      {rename ? (
        <TemplateNameDialog title="Rename template" ok="Save" name={rename.name} id={rename.id} onClose={() => setRename(null)} onDone={(n) => { renameTemplate(rename.id, n); setTimeout(() => toast('Template renamed')); }} />
      ) : null}
    </>
  );
};
