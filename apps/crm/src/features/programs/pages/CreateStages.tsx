// Page `CreateStages` — one component per state; ../routes.ts says which one each route renders.
import { useState } from 'react';
import { StagesBuilder } from '@/components/organisms/StagesBuilder';
import type { BuilderQuestion } from '@/components/organisms/ApplicationBuilder';
import { Icon } from '@/components/atoms/Icon';
import type { DropdownItem } from '@/components/molecules/DropdownMenu';
import { QTYPES } from '@/components/molecules/QuestionCard';
import { RULE_TYPES, type RuleCardProps, type RuleType } from '@/components/molecules/RuleCard';
import { confirmDel, reveal } from '@crm/shared/wizard/AppBuilderPane';
import { ExchangeWizardPage } from '@crm/shared/wizard/WizardShells';
import { NEW_REMINDER, ReminderDialog } from '@crm/shared/wizard/ReminderDialog';
import { CHOICE, COUNTRY_LIST, removeStageFrom, ruleD, ruleDs, ruleQ, ruleQs, ruleUnlinked, setPane, START_LABEL, stagesApi, usePane, useWiz, type RuleItem } from '@crm/shared/wizard/wizardStore';
import type { WizardUi } from '@crm/shared/wizard/useWizardUi';
import { removedToast, toast } from '@crm/shared/toast/toast';

const pickFile = (accept: string, onName: (n: string) => void) => {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = accept;
  inp.onchange = () => { const f = inp.files?.[0]; if (f) onName(f.name); };
  inp.click();
};

const ICO = (n: string) => <Icon name={`vx:${n}`} size={18} color="var(--c-primary-1000)" />;

function StagesStep({ ui }: { ui: WizardUi }) {
  const w = useWiz();
  const panel = usePane('stages');
  const [rem, setRem] = useState<{ k: number; j: number } | null>(null);
  const st = w.stages[w.stageIdx];
  const reveal1 = (id: string, input?: string) => reveal(`[data-key="${id}"]`, input);
  const rule = (it: RuleItem, k: number): RuleCardProps => {
    const q = ruleQ(it);
    const d = ruleD(it);
    return {
      'data-key': it.id,
      kind: it.kind, name: it.name, msg: it.msg, type: it.type, cond: it.cond, amount: it.amount, opts: it.opts, pick: it.pick,
      selected: w.ruleSel === it.id, required: !!it.req, visibility: it.vis ?? 'Public', note: it.note, noteOpen: it.noteOpen, reminders: it.rems ?? [], unlinked: ruleUnlinked(it),
      question: q?.title ?? '', questionChoice: !!q && (CHOICE.includes(q.type ?? '') || /Country/.test(q.type ?? '')), answer: it.ans ?? '', hasQuestions: ruleQs().length > 0,
      document: d ? d.name || d.sysName || '' : '', hasDocuments: ruleDs().length > 0,
      onSelect: () => stagesApi.selectRule(it.id),
      onName: (v) => stagesApi.item(k, (x) => { x.name = v; }),
      onMsg: (v) => stagesApi.item(k, (x) => { x.msg = v; }),
      onTypeClick: () => ui.openMenu(
        RULE_TYPES.map(([label, ico]) => ({ label, svg: ICO(ico) })),
        (v) => { const undo = stagesApi.setType(k, v as RuleType); if (undo) removedToast(`Rule type changed to ${v}`, undo); },
        { current: it.type, fit: true },
      ),
      onToggleNote: () => { stagesApi.item(k, (x) => { x.noteOpen = !x.noteOpen; }); if (!it.noteOpen) reveal1(it.id, 'input[placeholder^="Helper"]'); },
      onNote: (v) => stagesApi.item(k, (x) => { x.note = v; }),
      onCondClick: () => ui.openMenu(['=', '>', '<', '≥', '≤'], (v) => stagesApi.item(k, (x) => { x.cond = v; }), { current: it.cond, fit: true }),
      onAmount: (v) => stagesApi.item(k, (x) => { x.amount = v; }),
      onPick: (j) => stagesApi.item(k, (x) => { x.pick = j; }),
      onOpt: (j, v) => stagesApi.item(k, (x) => { (x.opts ??= [])[j] = v; }),
      onDelOpt: (j) => stagesApi.item(k, (x) => { x.opts!.splice(j, 1); x.pick = Math.min(x.pick ?? 0, x.opts!.length - 1); }),
      onAddOpt: () => stagesApi.item(k, (x) => { (x.opts ??= []).push('New option'); }),
      onQuestionClick: () => {
        const items: DropdownItem[] = [];
        const map: Array<BuilderQuestion | null> = [];
        let g = '';
        ruleQs().forEach((x) => {
          if (x.g !== g) { g = x.g; items.push({ group: g }); map.push(null); }
          items.push({ label: x.q.title, icon: `v:${QTYPES.find((y) => y[0] === x.q.type)?.[1] ?? 'question'}` });
          map.push(x.q);
        });
        ui.openMenu(items, (_v, i) => { const pickQ = map[i]; if (pickQ && it.qid !== pickQ.id) stagesApi.item(k, (x) => { x.qid = pickQ.id; x.ans = ''; }); }, { current: q?.title, fit: true, search: true, empty: 'No questions yet. Add them in the Application step.' });
      },
      onAnswerClick: () => {
        if (!q) return;
        const L = /Country/.test(q.type ?? '') ? [...COUNTRY_LIST] : (q.answers ?? []).filter((a) => a.trim());
        ui.openMenu(L, (v) => stagesApi.item(k, (x) => { x.ans = v; }), { current: it.ans, fit: true, empty: 'This question has no answers yet. Add them in the Application step.' });
      },
      onAnswer: (v) => stagesApi.item(k, (x) => { x.ans = v; }),
      onDocumentClick: () => {
        const L = ruleDs();
        ui.openMenu(L.map((x) => ({ label: x.name || x.sysName || '', icon: 'v:file' })), (_v, i) => stagesApi.item(k, (x) => { x.did = L[i].id; }), { current: d?.name, fit: true, search: true, empty: 'No documents yet. Add them in the Documents step.' });
      },
      onVisibilityClick: () => ui.openMenu(
        [{ label: 'Public', svg: ICO('global'), sub: 'Students and admins see this rule' }, { label: 'Internal', svg: ICO('profile-2user'), sub: 'Only admins see this rule' }],
        (v) => stagesApi.item(k, (x) => { x.vis = v as 'Public' | 'Internal'; }),
        { current: it.vis ?? 'Public' },
      ),
      onAddReminder: () => setRem({ k, j: -1 }),
      onEditReminder: (j) => setRem({ k, j }),
      onDeleteReminder: (j) => {
        const r = it.rems?.[j];
        stagesApi.item(k, (x) => { x.rems?.splice(j, 1); });
        if (r) removedToast('Reminder deleted', () => stagesApi.item(k, (x) => { (x.rems ??= []).splice(j, 0, r); }));
      },
      onDuplicate: () => { const id = stagesApi.duplicate(k); toast('Rule duplicated'); reveal1(id); },
      onRequired: (v) => stagesApi.item(k, (x) => { x.req = v; }),
      onDelete: () => { const { undo } = stagesApi.delItem(k); removedToast(`${it.kind === 'reminder' ? 'Reminder' : 'Rule'} deleted`, undo); },
    };
  };
  const addItem = (kind: 'rule' | 'reminder') => { const id = stagesApi.addItem(kind); if (!id) { toast('Add a stage first'); return; } reveal1(id); };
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
    <>
    <StagesBuilder
      stages={w.stages}
      stageIdx={w.stageIdx}
      rules={(st?.items ?? []).map(rule)}
      panelOpen={panel}
      onPanelOpen={(t) => setPane('stages', t)}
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
    {rem && st?.items[rem.k] ? (
      <ReminderDialog
        ruleName={st.items[rem.k].name}
        edit={rem.j >= 0}
        value={rem.j >= 0 ? st.items[rem.k].rems?.[rem.j] ?? NEW_REMINDER : NEW_REMINDER}
        onClose={() => setRem(null)}
        onSave={(n) => {
          stagesApi.item(rem.k, (x) => { x.rems ??= []; if (rem.j < 0) x.rems.push(n); else x.rems[rem.j] = n; });
          setRem(null);
          toast(rem.j < 0 ? 'Reminder added' : 'Reminder saved');
        }}
      />
    ) : null}
    </>
  );
}

/** `#create/stages` — step 2: stages and rules. */
export const Default = () => (
  <ExchangeWizardPage step={1}>{(ui) => <StagesStep ui={ui} />}</ExchangeWizardPage>
);
