// Page `CreateInfo` — one component per state; ../routes.ts says which one each route renders.
import { ProgramInfoForm, type ProgramInfoValue } from '@/components/organisms/ProgramInfoForm';
import { PLAN_DUE, type PlanDue } from '@/components/molecules/PaymentPlan';
import { PLACEMENTS } from '@/components/molecules/PlacementCell';
import { removedToast, toast } from '@crm/shared/toast/toast';
import { ExchangeWizardPage } from '@crm/shared/wizard/WizardShells';
import { addImages, isSA, PROGRAM_TYPES, patchInfo, plan, setProgramType, useWiz } from '@crm/shared/wizard/wizardStore';
import type { WizardUi } from '@crm/shared/wizard/useWizardUi';

function InfoStep({ ui }: { ui: WizardUi }) {
  const w = useWiz();
  const i = w.info;
  /** The store keeps the stage id of an installment; the form shows its name. */
  const value: ProgramInfoValue = { ...i, plan: { unit: i.plan?.unit ?? 'amt', items: (i.plan?.items ?? []).map((it) => ({ ...it, stage: w.stages.find((x) => x.id === it.stage)?.name ?? '' })) } };
  const items = i.plan?.items ?? [];
  return (
    <ProgramInfoForm
      module={isSA() ? 'studyAbroad' : 'exchange'}
      /* The tag: the program an imported or added placement already belongs to, other than this one. */
      placements={PLACEMENTS.map((p, k) => ({ ...p, id: p.id ?? String(k), usedIn: [(p as { prog?: string }).prog].filter((n): n is string => !!n && n !== i.name) }))}
      value={value}
      errors={w.err}
      onChange={patchInfo}
      onFiles={addImages}
      onSelect={() => ui.openMenu(PROGRAM_TYPES, setProgramType, { current: i.ptype, fit: true })}
      planHandlers={{
        onUnit: plan.unit,
        onCount: plan.count,
        onEven: plan.even,
        onFix: () => { const m = plan.fix(); if (m) toast(m); },
        onAdd: plan.add,
        onDelete: (k) => { const r = plan.del(k); if (r) removedToast(`${r.name} removed`, r.undo); },
        onField: plan.field,
        onDueClick: (k) => ui.openMenu(Object.values(PLAN_DUE), (v) => { const due = (Object.keys(PLAN_DUE) as PlanDue[]).find((x) => PLAN_DUE[x] === v); if (due) plan.due(k, due); }, { current: PLAN_DUE[items[k]?.due], fit: true }),
        onStageClick: (k) => {
          if (!w.stages.length) { toast('No stages yet. Add them in step 2 (Stages), then pick one here.'); return; }
          ui.openMenu(w.stages.map((x) => x.name || 'Untitled stage'), (v) => { const st = w.stages.find((x) => (x.name || 'Untitled stage') === v); if (st) plan.stage(k, st.id); }, { current: w.stages.find((x) => x.id === items[k]?.stage)?.name, fit: true });
        },
      }}
    />
  );
}
/** `#create/info` — step 1 of the new Exchange program wizard (empty form). */
export const Default = () => (
  <ExchangeWizardPage step={0}>{(ui) => <InfoStep ui={ui} />}</ExchangeWizardPage>
);
