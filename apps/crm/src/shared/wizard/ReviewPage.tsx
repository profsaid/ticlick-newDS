import { useNavigate } from 'react-router-dom';
import { WizardPage } from '@/components/templates/WizardPage';
import { WizardNext, WizardPrevious, WizardStepper } from '@/components/organisms/WizardFrame';
import { WizardReview } from '@/components/organisms/WizardReview';
import { Icon } from '@/components/atoms/Icon';
import { playSfx } from '@crm/shared/sfx/sfx';
import { toast } from '@crm/shared/toast/toast';
import { SUBS } from '@crm/shared/wizard-samples';
import { ReviewSummary, reviewChanges, reviewIssues, usePublishing, usePublishProgram, useReviewNav } from './review';
import { useSaveTemplate } from './TemplateDialogs';
import { useWizardUi } from './useWizardUi';
import { coreTitle, wizSteps, wizTitle } from './WizardShells';
import { coreStore, modR, resetWizard, useCore, useWiz, wizFromRow, wizStore, type Ctx } from './wizardStore';

const CORE_STEPS = ['Program Creation', 'Application', 'Documents'];
const CORE_SUBS = ['Learn how it works', SUBS[2], SUBS[3]];
const chime = () => setTimeout(() => playSfx('success'), 380);

/** `#create/review` and `#core/review` — "Review before you publish" (prototype `pgReview`). */
export function ReviewPage({ ctx }: { ctx: Ctx }) {
  const core = ctx === 'core';
  const w = useWiz();
  const c = useCore();
  const s = core ? c : w;
  const nav = useNavigate();
  const go = (path: string) => nav(modR(path));
  const ui = useWizardUi();
  const save = useSaveTemplate();
  const publishProgram = usePublishProgram();
  const stepTo = useReviewNav(ctx);
  const live = core ? c.created : !!w.live;
  const issues = reviewIssues(ctx, s, go);
  const errs = issues.filter((x) => x.level === 'err');
  const changes = live ? reviewChanges(ctx, s) : [];
  const nothing = live && !changes.length;
  const wiz = wizSteps();
  const steps = core ? CORE_STEPS : wiz.names;
  const bad = new Set(errs.map((x) => x.step));

  const done = () => {
    if (core) {
      const was = coreStore.get().created;
      coreStore.update((x) => { x.created = true; x.base = structuredClone({ sections: x.sections, docs: x.docs }); });
      chime();
      ui.openSuccess(was ? 'Changes published' : 'Core application published', was ? 'Every program now uses the updated version.' : 'It is now reused across all programs.', [
        { label: 'Done', variant: 'primary', fn: () => go('/core/creation') },
      ]);
      return;
    }
    const was = wizStore.get().live;
    const row = publishProgram();
    chime();
    ui.openSuccess(was ? 'Changes published' : 'Program published', was ? 'New applications will use the updated program.' : `Students can now see "${row.name}" and apply.`, [
      { label: 'View program', fn: () => { wizStore.reset(wizFromRow(row)); go('/create/info'); } },
      { label: 'Back to programs', variant: 'primary', fn: () => { resetWizard(); go('/programs'); } },
    ]);
  };
  const pub = usePublishing(done);
  const publish = () => { if (!errs.length) pub.publish(); };

  const next = core
    ? ['The application is saved to every student’s profile.', 'Every program starts from these questions and documents.', live ? 'Programs use the updated version from now on.' : 'You can edit it at any time.']
    : live
      ? ['Changes apply to new applications only.', 'Applications already submitted keep their answers.', 'The program stays visible in the Student Portal.']
      : ['Students can see this program in the Student Portal.', 'They can apply as soon as it is published.', 'You can still edit it later.'];
  const base = core ? 'core' : 'create';

  return (
    <>
      <WizardPage
        route={modR(`/${base}/review`).slice(1)}
        wizard={{
          title: core ? coreTitle() : wizTitle(w.editName),
          onBack: () => go('/programs'),
          titleExtra: !core && w.tplName ? <span className="pill !h-7 bg-primary-100 text-primary-1000 max-w-[280px]" data-pt-pill><span className="truncate">Template: {w.tplName}</span></span> : undefined,
          headerAction: core ? undefined : (
            <button type="button" className="btn btn-w h-10 px-4 shrink-0" onClick={() => save.open(wizStore.get(), (wizStore.get().info.name || '').trim())}>
              <Icon name="vx:layer" size={18} color="#5B31AA" />Save as template
            </button>
          ),
          steps: <WizardStepper steps={steps} current={-1} done={steps.map((_, k) => k).filter((k) => !bad.has(steps[k]))} subtitles={core ? CORE_SUBS : wiz.subs} onStep={(i) => go(`/${core ? ['core/creation', 'core/application', 'core/documents'][i] : wiz.routes[i]}`)} />,
          footer: (
            <>
              <WizardPrevious onClick={() => go(`/${base}/documents`)} />
              <WizardNext nextLabel={live ? 'Publish changes' : core ? 'Publish application' : 'Publish program'} last disabled={!!errs.length || nothing} disabledTitle={errs.length ? 'Fix the problems listed above first' : ''} busy={pub.busy ? 'Publishing…' : undefined} onSaveLater={() => toast('Saved as draft')} onNext={publish} />
            </>
          ),
        }}
      >
        <div {...ui.wrapProps}>
          <WizardReview live={live} issues={issues} changes={changes} summary={live ? undefined : <ReviewSummary ctx={ctx} w={s} onEdit={(step) => go(`/${base}/${step}`)} />} next={next} failed={pub.failed} onRetry={publish} onEditStep={stepTo} />
        </div>
      </WizardPage>
      {ui.node}
      {save.node}
    </>
  );
}
