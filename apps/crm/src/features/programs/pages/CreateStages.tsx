// Page `CreateStages` — one component per state; ../routes.ts says which one each route renders.
import { StagesBuilder } from '@/components/organisms/StagesBuilder';
import type { RuleCardProps } from '@/components/molecules/RuleCard';
import { confirmDel } from '@crm/shared/wizard/AppBuilderPane';
import { ExchangeWizardPage } from '@crm/shared/wizard/WizardShells';
import { removeStageFrom, START_LABEL, stagesApi, useWiz, type RuleItem } from '@crm/shared/wizard/wizardStore';
import type { WizardUi } from '@crm/shared/wizard/useWizardUi';
import { toast } from '@crm/shared/toast/toast';

const pickFile = (accept: string, onName: (n: string) => void) => {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = accept;
  inp.onchange = () => { const f = inp.files?.[0]; if (f) onName(f.name); };
  inp.click();
};

function StagesStep({ ui }: { ui: WizardUi }) {
  const w = useWiz();
  const st = w.stages[w.stageIdx];
  const rule = (it: RuleItem, k: number): RuleCardProps => ({
    kind: it.kind, name: it.name, msg: it.msg, type: it.type, cond: it.cond, amount: it.amount, opts: it.opts, pick: it.pick,
    onName: (v) => stagesApi.item(k, (x) => { x.name = v; }),
    onMsg: (v) => stagesApi.item(k, (x) => { x.msg = v; }),
    onTypeClick: () => ui.openMenu(['Payment', 'True/False'], (v) => stagesApi.item(k, (x) => { x.type = v as RuleItem['type']; if (v === 'True/False' && !(x.opts ?? []).length) { x.opts = ['Approved', 'Reject', 'Hold']; x.pick = 0; } }), { current: it.type, fit: true }),
    onCondClick: () => ui.openMenu(['=', '>', '<', '≥', '≤'], (v) => stagesApi.item(k, (x) => { x.cond = v; }), { current: it.cond, fit: true }),
    onAmount: (v) => stagesApi.item(k, (x) => { x.amount = v; }),
    onPick: (j) => stagesApi.item(k, (x) => { x.pick = j; }),
    onOpt: (j, v) => stagesApi.item(k, (x) => { (x.opts ??= [])[j] = v; }),
    onDelOpt: (j) => stagesApi.item(k, (x) => { x.opts!.splice(j, 1); x.pick = Math.min(x.pick ?? 0, x.opts!.length - 1); }),
    onAddOpt: () => stagesApi.item(k, (x) => { (x.opts ??= []).push('New option'); }),
    onDelete: () => stagesApi.delItem(k),
  });
  const addItem = (kind: 'rule' | 'reminder') => { if (!stagesApi.addItem(kind)) toast('Add a stage first'); };
  const onDeleteStage = (i: number) => {
    const sg = w.stages[i];
    const linked = w.sections.filter((s) => s.stage === sg.id);
    if (!linked.length) { confirmDel('wiz', `"${sg.name}"`, (x) => removeStageFrom(x, i)); return; }
    const doDel = () => {
      stagesApi.remove(i);
      toast(`${linked.length} section${linked.length > 1 ? 's' : ''} moved to ${START_LABEL}`);
    };
    ui.openModal(`Delete "${sg.name}"?`, (
      <p>{linked.length} section{linked.length > 1 ? 's are' : ' is'} linked to this stage ({linked.map((s, n) => <span key={s.id}>{n ? ', ' : ''}<b>{s.name}</b></span>)}). {linked.length > 1 ? 'They' : 'It'} will move to <b>{START_LABEL}</b>.</p>
    ), [{ label: 'Cancel' }, { label: 'Delete', variant: 'danger', fn: doDel }]);
  };
  return (
    <StagesBuilder
      stages={w.stages}
      stageIdx={w.stageIdx}
      rules={(st?.items ?? []).map(rule)}
      onStageNav={stagesApi.nav}
      onSelectStage={stagesApi.select}
      onDeleteStage={onDeleteStage}
      onAddStage={() => { stagesApi.add(); toast('Stage added'); setTimeout(() => document.querySelector<HTMLElement>('[aria-label="Stage name"]')?.focus(), 90); }}
      onAddRule={() => addItem('rule')}
      onAddReminder={() => addItem('reminder')}
      onStageName={stagesApi.name}
      onDesc={stagesApi.desc}
      onPickFile={(kind) => pickFile(kind === 'docName' ? '.pdf,.docx,.xlsx,.csv' : '.mp4,.mov', (n) => { stagesApi.file(kind, n); toast('File attached'); })}
    />
  );
}

/** `#create/stages` — step 2: stages and rules. */
export const Default = () => (
  <ExchangeWizardPage step={1}>{(ui) => <StagesStep ui={ui} />}</ExchangeWizardPage>
);
