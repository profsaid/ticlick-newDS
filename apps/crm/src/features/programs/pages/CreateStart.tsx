// Page `CreateStart` — `#create/start`: how to start a new Exchange program (prototype `pgStart`).
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { WizardPage } from '@/components/templates/WizardPage';
import { ProgramTemplates } from '@/components/organisms/ProgramTemplates';
import { removedToast, toast } from '@crm/shared/toast/toast';
import { useWizardUi } from '@crm/shared/wizard/useWizardUi';
import { wizTitle } from '@crm/shared/wizard/WizardShells';
import { modR } from '@crm/shared/wizard/wizardStore';
import { TemplateNameDialog } from '@crm/shared/wizard/TemplateDialogs';
import {
  deleteTemplate, editTemplate, findTemplate, retryTemplates, setTemplateQuery, settleTemplates, startProgram, templateCard, useTemplates,
  type ProgramTemplate,
} from '@crm/shared/wizard/templates';

/** `#create/start` — Blank program, My templates, Ticlick templates. ⋮ on your own: Edit, Delete (Undo). */
export const Default = () => {
  const nav = useNavigate();
  const go = (path: string) => nav(modR(path));
  const ui = useWizardUi();
  const { status, list, query } = useTemplates();
  const [edit, setEdit] = useState<ProgramTemplate | null>(null);
  useEffect(() => settleTemplates(), [status]);
  const begin = (t: ProgramTemplate | null) => { startProgram(t); go('/create/info'); if (t) toast(`"${t.name}" applied. You can change everything.`); };
  return (
    <>
      <WizardPage route="create/start" wizard={{ title: wizTitle(), onBack: () => go('/programs'), footer: null }}>
        <div {...ui.wrapProps}>
          <ProgramTemplates
            status={status} templates={list.map(templateCard)} query={query}
            onQuery={setTemplateQuery} onClearSearch={() => setTemplateQuery('')} onRetry={retryTemplates} onBlank={() => begin(null)}
            onUse={(c) => begin(findTemplate(c.id) ?? null)}
            onMore={(c, anchor) => {
              const t = findTemplate(c.id);
              if (!t) return;
              ui.openMenu([{ label: 'Edit', icon: 'v:edit' }, { label: 'Delete', icon: 'v:trash', danger: true }], (v) => {
                if (v === 'Edit') { setTimeout(() => setEdit(t)); return; }
                const undo = deleteTemplate(t.id);
                removedToast('Template deleted', undo);
              }, { right: true });
              void anchor;
            }}
          />
        </div>
      </WizardPage>
      {ui.node}
      {edit ? (
        <TemplateNameDialog title="Edit template" ok="Save" name={edit.name} about={edit.about} id={edit.id} onClose={() => setEdit(null)} onDone={(n, ab) => { editTemplate(edit.id, n, ab); setTimeout(() => toast('Template saved')); }} />
      ) : null}
    </>
  );
};
