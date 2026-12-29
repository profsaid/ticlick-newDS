// Page `CreateStages` — one component per state; ../routes.ts says which one each route renders.
import { useLayoutEffect, useState, useContext } from 'react';
import { StagesBuilder } from '@/components/organisms/StagesBuilder';
import type { BuilderQuestion } from '@/components/organisms/ApplicationBuilder';
import { Icon } from '@/components/atoms/Icon';
import type { DropdownItem } from '@/components/molecules/DropdownMenu';
import { QTYPES } from '@/components/molecules/QuestionCard';
import { RULE_PAYMENT, RULE_TYPES, ruleType, type RuleCardProps, type RuleType } from '@/components/molecules/RuleCard';
import { DescriptionPopover } from '@/components/molecules/DescriptionPopover';
import { ReminderDialog } from '@/components/organisms/ReminderDialog';
import { StagePreview, type PreviewRule } from '@/components/organisms/StudentPreview';
import type { Reminder } from '@/utils/reminders';
import { confirmDel, reveal } from '@crm/shared/wizard/AppBuilderPane';
import { ExchangeWizardPage } from '@crm/shared/wizard/WizardShells';
import { isSA, seedSaStages, toggleStageHidden, removeStageFrom, ruleD, ruleDs, ruleQ, ruleQs, ruleUnlinked, setPane, START_LABEL, stagesApi, usePane, useWiz, type RuleItem } from '@crm/shared/wizard/wizardStore';
import type { WizardUi } from '@crm/shared/wizard/useWizardUi';
import { RuleCard } from '@/components/molecules/RuleCard';
import { ActionMessageDialog, ActionPreviewDialog, ActionRuleCard } from '@/components/organisms/StageActions';
import { PopupPreviewContext } from '@crm/shared/wizard/popupPreview';
import { actionDef, actionOutcomes, actionVars, SA_HIDABLE, saStageIcon, saStageKey } from '@crm/shared/wizard/saStages';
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
  /* k = item of the stage (-1 = a new stage reminder); j = reminder of a rule (-1 = new), null = a stage reminder */
  const [rem, setRem] = useState<{ k: number; j: number | null } | null>(null);
  const [describe, setDescribe] = useState<{ k: number; anchor: HTMLElement } | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  /* stage action: the message dialog (j = -1: a new reminder) or the preview of its messages */
  const [msg, setMsg] = useState<{ k: number; j: number } | { k: number; preview: true } | null>(null);
  /* the eye of a stage action: the Tracker popup */
  const PopupPreview = useContext(PopupPreviewContext);
  const [popup, setPopup] = useState<{ stage: string; outcome: string } | null>(null);
  const sa = isSA();
  useLayoutEffect(() => { if (sa) seedSaStages(); }, [sa, w.saFixed]);
  const st = w.stages[w.stageIdx];
  const reveal1 = (id: string, input?: string) => reveal(`[data-key="${id}"]`, input);
  const rule = (it: RuleItem, k: number): RuleCardProps => {
    if (it.kind === 'reminder') {
      return {
        'data-key': it.id, kind: 'reminder', name: '', reminder: it.rem,
        onEditReminder: () => setRem({ k, j: null }),
        onDelete: () => { const { undo } = stagesApi.delItem(k); removedToast('Reminder deleted', undo); },
      };
    }
    const q = ruleQ(it);
    const d = ruleD(it);
    return {
      'data-key': it.id,
      name: it.name, type: it.type, cond: it.cond, amount: it.amount, opts: it.opts, pick: it.pick,
      selected: w.ruleSel === it.id, required: !!it.req, visibility: it.vis ?? 'Public', desc: it.desc, reminders: it.rems ?? [], unlinked: ruleUnlinked(it),
      question: q?.title ?? '', hasQuestions: ruleQs().length > 0, flight: it.flt ?? 'Destination',
      document: d ? d.name || d.sysName || '' : '', hasDocuments: ruleDs().length > 0,
      onSelect: () => stagesApi.selectRule(it.id),
      onName: (v) => stagesApi.item(k, (x) => { x.name = v; }),
      onDescribe: (anchor) => setDescribe({ k, anchor }),
      onPreview: () => setPreview(it.id),
      onFlight: (v) => stagesApi.item(k, (x) => { x.flt = v; (x.rems ?? []).forEach((m) => { m.ref = `${v} flight`; }); }),
      onTypeClick: () => ui.openMenu(
        (sa ? [...RULE_TYPES, RULE_PAYMENT] : RULE_TYPES).map(([label, ico]) => ({ label, svg: ICO(ico) })),
        (v) => { const undo = stagesApi.setType(k, v as RuleType); if (undo) removedToast(`Rule type changed to ${v}`, undo); },
        { current: it.type, fit: true },
      ),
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
      onDocumentClick: () => {
        const L = ruleDs();
        ui.openMenu(L.map((x) => ({ label: x.name || x.sysName || '', icon: 'v:file' })), (_v, i) => stagesApi.item(k, (x) => { x.did = L[i].id; }), { current: d?.name, fit: true, search: true, empty: 'No documents yet. Add them in the Documents step.' });
      },
      onVisibilityClick: () => ui.openMenu(
        [{ label: 'Public', svg: ICO('global'), sub: 'All admins see this rule' }, { label: 'Private', svg: ICO('lock'), sub: 'Only you see this rule' }],
        (v) => stagesApi.item(k, (x) => { x.vis = v as 'Public' | 'Private'; }),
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
      onDelete: () => { const { undo } = stagesApi.delItem(k); removedToast('Rule deleted', undo); },
    };
  };
  const actCard = (it: RuleItem, k: number) => (
    <ActionRuleCard
      key={it.id} data-key={it.id} name={it.name} outcome={it.outcome!} when={actionDef(it)?.[2]} desc={it.desc} messages={it.msgs ?? []} selected={w.ruleSel === it.id}
      onSelect={() => stagesApi.selectRule(it.id)}
      onName={(v) => stagesApi.item(k, (x) => { x.name = v; })}
      onDescribe={(anchor) => setDescribe({ k, anchor })}
      onActionClick={() => {
        const used = st.items.filter((x) => x.act && x !== it && x.rn === it.rn).map((x) => x.outcome);
        const L = actionOutcomes(it);
        ui.openMenu(L.map((o) => ({ label: o, sub: used.includes(o) ? 'Added' : '', disabled: used.includes(o) })), (v) => { if (v !== it.outcome) stagesApi.item(k, (x) => { x.outcome = v; }); }, { current: it.outcome, fit: true });
      }}
      onPreviewPopup={() => setPopup({ stage: it.stk!, outcome: it.outcome! })}
      onPreviewMessages={() => setMsg({ k, preview: true })}
      onAddReminder={() => { stagesApi.selectRule(it.id); setMsg({ k, j: -1 }); }}
      onEditMessage={(j) => { stagesApi.selectRule(it.id); setMsg({ k, j }); }}
      onToggleMessage={(j) => { const m = it.msgs![j]; const on = !m.on; stagesApi.item(k, (x) => { x.msgs![j].on = on ? 1 : 0; }); toast(`${m.ch} ${on ? 'on' : 'off'} for ${it.outcome}`); }}
      onDeleteMessage={(j) => { const m = it.msgs![j]; stagesApi.item(k, (x) => { x.msgs!.splice(j, 1); }); removedToast('Reminder deleted', () => stagesApi.item(k, (x) => { x.msgs!.splice(j, 0, m); })); }}
    />
  );
  const fixed = sa ? {
    cards: (st?.items ?? []).map((it, k) => { if (it.act) return actCard(it, k); const p = rule(it, k); return <RuleCard key={it.id} {...p} />; }),
    note: `The stages are fixed. You can hide ${SA_HIDABLE.join(', ').replace(/, ([^,]*)$/, ' or $1')} for this program, only now while creating it. The admin moves the student to the next stage manually.`,
    icon: (s: { name: string }) => saStageIcon(s.name),
    hideName: (s: { name: string }) => (SA_HIDABLE.includes(saStageKey(s.name)) ? saStageKey(s.name) : null),
    onToggleHidden: (i: number) => { const s = w.stages[i]; toggleStageHidden(i); toast(`${saStageKey(s.name)} ${s.hidden ? 'shown' : 'hidden'} in this program`); },
  } : undefined;
  const msgItem = msg && st ? st.items[msg.k] : undefined;
  const addRule = () => { const id = stagesApi.addRule(); if (!id) { toast('Add a stage first'); return; } reveal1(id); };
  const addReminder = () => { if (!st) { toast('Add a stage first'); return; } setRem({ k: -1, j: null }); };
  const onDeleteStage = (i: number) => {
    const sg = w.stages[i];
    const linked = w.sections.filter((s) => s.stage === sg.id);
    if (!linked.length) { confirmDel('wiz', `"${sg.name}"`, (x) => removeStageFrom(x, i)); return; }
    const doDel = () => {
      stagesApi.remove(i);
      toast(`${linked.length} section${linked.length > 1 ? 's' : ''} moved to ${START_LABEL}`);
    };
    ui.openModal(`Delete "${sg.name}"?`, (
      <p>{linked.length} section{linked.length > 1 ? 's are' : ' is'} linked to this stage ({linked.map((s, n) => <span key={s.id}>{n ? ', ' : ''}<b>{s.name}</b></span>)}). {linked.length > 1 ? 'They' : 'It'} will move to <b>{START_LABEL}</b> stage.</p>
    ), [{ label: 'Cancel' }, { label: 'Delete', variant: 'danger', fn: doDel }]);
  };
  return (
    <>
    <StagesBuilder
      stages={w.stages}
      stageIdx={w.stageIdx}
      rules={sa ? [] : (st?.items ?? []).map(rule)}
      fixed={fixed}
      panelOpen={panel}
      onPanelOpen={(t) => setPane('stages', t)}
      onStageNav={stagesApi.nav}
      onSelectStage={stagesApi.select}
      onDeleteStage={onDeleteStage}
      onAddStage={() => { stagesApi.add(); toast('Stage added'); setTimeout(() => document.querySelector<HTMLElement>('[aria-label="Stage name"]')?.focus(), 90); }}
      onAddRule={addRule}
      onAddReminder={addReminder}
      onStageName={stagesApi.name}
      onDesc={stagesApi.desc}
      onPickFile={(kind) => pickFile(kind === 'docName' ? '.pdf,.docx,.xlsx,.csv' : '.mp4,.mov', (n) => { stagesApi.file(kind, n); toast('File attached'); })}
    />
    {popup && PopupPreview ? <PopupPreview key={`${popup.stage}|${popup.outcome}`} stage={popup.stage} outcome={popup.outcome} hidden={w.stages.filter((s) => s.hidden).map((s) => saStageKey(s.name))} onClose={() => setPopup(null)} /> : null}
    {msg && msgItem && 'preview' in msg ? <ActionPreviewDialog rule={{ name: msgItem.name, outcome: msgItem.outcome! }} messages={msgItem.msgs ?? []} onClose={() => setMsg(null)} /> : null}
    {msg && msgItem && 'j' in msg ? (
      <ActionMessageDialog
        rule={{ name: msgItem.name, outcome: msgItem.outcome! }} variables={actionVars(msgItem)} value={msg.j >= 0 ? msgItem.msgs![msg.j] : undefined}
        onClose={() => setMsg(null)} onFileTooLarge={() => toast('The file is larger than 10 MB')}
        onSave={(n) => {
          const old = msg.j >= 0 ? msgItem.msgs![msg.j] : undefined;
          stagesApi.item(msg.k, (x) => { x.msgs ??= []; if (msg.j < 0) x.msgs.push(n); else x.msgs[msg.j] = n; });
          setMsg(null);
          toast(old ? (n.pend && !old.pend ? 'Saved · waiting for WhatsApp approval' : 'Message saved') : 'Reminder added');
        }}
      />
    ) : null}
    {rem && st ? <StageReminder rem={rem} onClose={() => setRem(null)} /> : null}
    {describe && st?.items[describe.k] ? (
      <DescriptionPopover
        anchor={describe.anchor} value={st.items[describe.k].desc || st.items[describe.k].note}
        onClose={() => setDescribe(null)}
        onSave={(v) => {
          const had = !!(st.items[describe.k].desc || st.items[describe.k].note);
          stagesApi.item(describe.k, (x) => { x.desc = v; x.note = ''; });
          setDescribe(null);
          toast(v ? (had ? 'Description saved' : 'Description added') : 'Description removed');
        }}
      />
    ) : null}
    {preview && st ? (
      <StagePreview
        name={st.name} desc={st.desc} onClose={() => setPreview(null)}
        current={st.items.filter((x) => x.kind !== 'reminder' && !x.act).findIndex((x) => x.id === preview)}
        rules={st.items.filter((x) => x.kind !== 'reminder' && !x.act).map((x): PreviewRule => ({
          name: x.name, desc: x.desc || x.note, type: x.type, required: x.req, opts: x.opts, flight: x.flt, amount: x.amount, question: ruleQ(x), document: ruleD(x),
        }))}
      />
    ) : null}
    </>
  );
}

/** "Create New Reminder" / "Edit reminder" of the stage (`j === null`) or of one of its rules. */
function StageReminder({ rem, onClose }: { rem: { k: number; j: number | null }; onClose: () => void }) {
  const w = useWiz();
  const st = w.stages[w.stageIdx];
  const it = rem.k >= 0 ? st.items[rem.k] : undefined;
  const forRule = rem.j !== null && !!it;
  const value = forRule ? (rem.j! >= 0 ? it!.rems?.[rem.j!] : undefined) : it?.rem;
  return (
    <ReminderDialog
      rule={forRule ? { name: it!.name, type: it!.type ?? 'True/False', icon: ruleType(it!.type)[1], flight: it!.flt } : undefined}
      stage={st.name}
      value={value}
      onClose={onClose}
      onFileAttached={() => toast('File attached')}
      onFileTooLarge={() => toast('The file is larger than 10 MB')}
      onFileRemoved={(undo) => removedToast('File removed', undo)}
      onSave={(n: Reminder) => {
        if (forRule) stagesApi.item(rem.k, (x) => { x.rems ??= []; if (rem.j! < 0) x.rems.push(n); else x.rems[rem.j!] = n; });
        else stagesApi.saveStageReminder(rem.k, n);
        onClose();
        toast(value ? 'Reminder saved' : 'Reminder added');
      }}
    />
  );
}

/** `#create/stages` — step 2: stages and rules. */
export const Default = () => (
  <ExchangeWizardPage step={1}>{(ui) => <StagesStep ui={ui} />}</ExchangeWizardPage>
);
