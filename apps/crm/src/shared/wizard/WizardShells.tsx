import { useEffect, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { WizardPage } from '@/components/templates/WizardPage';
import { WizardNext, WizardPrevious, WizardStepper } from '@/components/organisms/WizardFrame';
import { playSfx } from '@crm/shared/sfx/sfx';
import { toast } from '@crm/shared/toast/toast';
import { Icon } from '@/components/atoms/Icon';
import { useSaveTemplate } from './TemplateDialogs';
import { SUBS } from '@crm/shared/wizard-samples';
import { useWizardUi, type WizardUi } from './useWizardUi';
import { clearCoreDraw, clearDraw, CORE_STEPS, isSA, modR, coreStore, markCoreDone, markStepDone, resetWizard, useCore, useWiz, validateInfo, WIZ_STEPS, wizStore } from './wizardStore';

const WIZ_NAMES = ['Program Info', 'Stages', 'Application', 'Documents'];
/* Study Abroad has a Schools step after Program Info (prototype `SUBS_SA`: no subtitle of its own) */
const SA_NAMES = ['Program Info', 'Schools', 'Stages', 'Application', 'Documents'];
const SA_SUBS = [SUBS[0], null, SUBS[1], SUBS[2], SUBS[3]];
/** Steps of the program wizard of the current module: names, subtitles and routes (without the `sa/` prefix). */
export const wizSteps = () => (isSA()
  ? { names: SA_NAMES, subs: SA_SUBS, routes: ['create/info', 'create/schools', 'create/stages', 'create/application', 'create/documents'] }
  : { names: WIZ_NAMES, subs: SUBS, routes: [...WIZ_STEPS] as string[] });
export const wizTitle = (editName?: string) => (editName ? `Edit "${editName}"` : isSA() ? 'New Study Abroad Program' : 'New Exchange Program');
export const coreTitle = () => (isSA() ? 'Study Abroad Core Application' : 'Exchange Core Application');
const CORE_NAMES = ['Program Creation', 'Application', 'Documents'];
const CORE_SUBS = ['Learn how it works', SUBS[2], SUBS[3]];
const chime = () => setTimeout(() => playSfx('success'), 380);

/** The steps of the new program wizard (Exchange: 4, Study Abroad: 5): title, stepper, footer (Cancel / Previous, Save for later, Next / Publish) and the prototype's `wizBack`, `wizCancel`, `wstep`, `wprev`, `wnext`, `saveLater`, `wpublish`. */
export function ExchangeWizardPage({ step, children }: { step: 0 | 1 | 2 | 3 | 'schools'; children: (ui: WizardUi) => ReactNode }) {
  const ui = useWizardUi();
  const w = useWiz();
  const nav = useNavigate();
  const go = (path: string) => nav(modR(path));
  const { names, subs, routes } = wizSteps();
  const route = step === 'schools' ? 'create/schools' : WIZ_STEPS[step];
  const at = routes.indexOf(route);
  const save = useSaveTemplate();
  useEffect(() => {
    if (!w.draw) return undefined;
    const t = setTimeout(clearDraw, 1500);
    return () => clearTimeout(t);
  }, [w.draw]);

  const last = at === routes.length - 1;
  const cancel = () => ui.openModal('Discard this program?', 'Your changes will be lost.', [
    { label: 'Keep editing' },
    { label: 'Discard', variant: 'primary', fn: () => { resetWizard(); go('/programs'); } },
  ]);
  const next = () => {
    if (step === 0) {
      const msg = validateInfo();
      if (msg) { toast(msg); return; }
    }
    if (last) { go('/create/review'); return; }
    if (!wizStore.get().doneR.includes(route)) chime();
    markStepDone(route);
    go(`/${routes[at + 1]}`);
  };
  const done = w.doneR.map((r) => routes.indexOf(r)).filter((i) => i >= 0);
  return (
    <>
      <WizardPage
        route={modR(`/${route}`).slice(1)}
        wizard={{
          title: wizTitle(w.editName),
          onBack: () => go('/programs'),
          titleExtra: w.tplName ? <span className="pill !h-7 bg-primary-100 text-primary-1000 max-w-[280px]" data-pt-pill><span className="truncate">Template: {w.tplName}</span></span> : undefined,
          headerAction: (
            <button type="button" className="btn btn-w h-10 px-4 shrink-0" onClick={() => save.open(wizStore.get(), (wizStore.get().info.name || '').trim())}>
              <Icon name="vx:layer" size={18} color="#5B31AA" />Save as template
            </button>
          ),
          steps: <WizardStepper steps={names} current={at} done={done} subtitles={subs} drawIndex={w.draw ? routes.indexOf(w.draw) : -1} onStep={(i) => go(`/${routes[i]}`)} />,
          footer: (
            <>
              {at === 0 ? <WizardPrevious label="Cancel" onClick={cancel} /> : <WizardPrevious onClick={() => go(`/${routes[at - 1]}`)} />}
              <WizardNext nextLabel={last ? 'Review and publish' : 'Next'} onSaveLater={() => toast('Saved as draft')} onNext={next} />
            </>
          ),
        }}
      >
        <div {...ui.wrapProps}>{children(ui)}</div>
      </WizardPage>
      {ui.node}
      {save.node}
    </>
  );
}

/** Steps 2 and 3 of the Exchange core application (step 1, the intro, has its own page): `coreBack`, `cstep`, `cprevC`, `cprev`, `cnext`, `cpublish`, `saveLater`. */
export function CoreWizardPage({ step, children }: { step: 1 | 2; children: (ui: WizardUi) => ReactNode }) {
  const ui = useWizardUi();
  const c = useCore();
  const nav = useNavigate();
  const go = (path: string) => nav(modR(path));
  useEffect(() => {
    if (c.draw < 0) return undefined;
    const t = setTimeout(clearCoreDraw, 1500);
    return () => clearTimeout(t);
  }, [c.draw]);

  const next = () => {
    if (step === 1) {
      if (!coreStore.get().doneC.includes(1)) chime();
      markCoreDone(1);
      go('/core/documents');
      return;
    }
    go('/core/review');
  };
  return (
    <>
      <WizardPage
        route={modR(`/${CORE_STEPS[step]}`).slice(1)}
        wizard={{
          title: coreTitle(),
          onBack: () => go('/programs'),
          steps: <WizardStepper steps={CORE_NAMES} current={step} done={[0, ...c.doneC]} subtitles={CORE_SUBS} drawIndex={c.draw} onStep={(i) => go(`/${CORE_STEPS[i]}`)} />,
          footer: (
            <>
              <WizardPrevious onClick={() => go(step === 1 ? '/core/creation' : '/core/application')} />
              <WizardNext nextLabel={step === 2 ? 'Review and publish' : 'Next'} onSaveLater={() => toast('Saved as draft')} onNext={next} />
            </>
          ),
        }}
      >
        <div {...ui.wrapProps}>{children(ui)}</div>
      </WizardPage>
      {ui.node}
    </>
  );
}
