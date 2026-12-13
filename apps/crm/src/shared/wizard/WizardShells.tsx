import { useEffect, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { WizardPage } from '@/components/templates/WizardPage';
import { WizardNext, WizardPrevious, WizardStepper } from '@/components/organisms/WizardFrame';
import { playSfx } from '@crm/shared/sfx/sfx';
import { toast } from '@crm/shared/toast/toast';
import { SUBS } from '@crm/shared/wizard-samples';
import { useWizardUi, type WizardUi } from './useWizardUi';
import { clearCoreDraw, clearDraw, CORE_STEPS, coreStore, markCoreDone, markStepDone, resetWizard, useCore, useWiz, validateInfo, WIZ_STEPS, wizStore } from './wizardStore';

const WIZ_NAMES = ['Program Info', 'Stages', 'Application', 'Documents'];
const CORE_NAMES = ['Program Creation', 'Application', 'Documents'];
const CORE_SUBS = ['Learn how it works', SUBS[2], SUBS[3]];
const chime = () => setTimeout(() => playSfx('success'), 380);

/** The four steps of the new Exchange program wizard: title, stepper, footer (Cancel / Previous, Save for later, Next / Publish) and the prototype's `wizBack`, `wizCancel`, `wstep`, `wprev`, `wnext`, `saveLater`, `wpublish`. */
export function ExchangeWizardPage({ step, children }: { step: 0 | 1 | 2 | 3; children: (ui: WizardUi) => ReactNode }) {
  const ui = useWizardUi();
  const w = useWiz();
  const go = useNavigate();
  useEffect(() => {
    if (!w.draw) return undefined;
    const t = setTimeout(clearDraw, 1500);
    return () => clearTimeout(t);
  }, [w.draw]);

  const last = step === 3;
  const cancel = () => ui.openModal('Discard this program?', 'Your changes will be lost.', [
    { label: 'Keep editing' },
    { label: 'Discard', variant: 'primary', fn: () => { resetWizard(); go('/programs'); } },
  ]);
  const publish = () => {
    markStepDone(WIZ_STEPS[3]);
    chime();
    ui.openSuccess('Program published', 'The new exchange program is now live.', [
      { label: 'Back to Programs', variant: 'primary', fn: () => { resetWizard(); go('/programs'); } },
    ]);
  };
  const next = () => {
    if (last) { publish(); return; }
    if (step === 0) {
      const msg = validateInfo();
      if (msg) { toast(msg); return; }
    }
    if (!wizStore.get().doneR.includes(WIZ_STEPS[step])) chime();
    markStepDone(WIZ_STEPS[step]);
    go(`/${WIZ_STEPS[step + 1]}`);
  };
  const done = w.doneR.map((r) => WIZ_STEPS.indexOf(r as (typeof WIZ_STEPS)[number])).filter((i) => i >= 0);
  return (
    <>
      <WizardPage
        route={WIZ_STEPS[step]}
        wizard={{
          title: w.editName ? `Edit "${w.editName}"` : 'New Exchange Program',
          onBack: () => go('/programs'),
          steps: <WizardStepper steps={WIZ_NAMES} current={step} done={done} subtitles={SUBS} drawIndex={w.draw ? WIZ_STEPS.indexOf(w.draw as (typeof WIZ_STEPS)[number]) : -1} onStep={(i) => go(`/${WIZ_STEPS[i]}`)} />,
          footer: (
            <>
              {step === 0 ? <WizardPrevious label="Cancel" onClick={cancel} /> : <WizardPrevious onClick={() => go(`/${WIZ_STEPS[step - 1]}`)} />}
              <WizardNext nextLabel={last ? 'Publish' : 'Next'} last={last} onSaveLater={() => toast('Saved as draft')} onNext={next} />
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

/** Steps 2 and 3 of the Exchange core application (step 1, the intro, has its own page): `coreBack`, `cstep`, `cprevC`, `cprev`, `cnext`, `cpublish`, `saveLater`. */
export function CoreWizardPage({ step, children }: { step: 1 | 2; children: (ui: WizardUi) => ReactNode }) {
  const ui = useWizardUi();
  const c = useCore();
  const go = useNavigate();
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
    if (!coreStore.get().sections.length) { toast('Add at least one section before publishing'); return; }
    coreStore.update((s) => { s.created = true; });
    ui.openSuccess('Core application published', 'It is now reused across all programs.', [
      { label: 'Done', variant: 'primary', fn: () => go('/core/creation') },
    ]);
  };
  return (
    <>
      <WizardPage
        route={CORE_STEPS[step]}
        wizard={{
          title: 'Exchange Core Application',
          onBack: () => go('/programs'),
          steps: <WizardStepper steps={CORE_NAMES} current={step} done={[0, ...c.doneC]} subtitles={CORE_SUBS} drawIndex={c.draw} onStep={(i) => go(`/${CORE_STEPS[i]}`)} />,
          footer: (
            <>
              <WizardPrevious onClick={() => go(step === 1 ? '/core/creation' : '/core/application')} />
              <WizardNext nextLabel={step === 2 ? 'Publish' : 'Next'} last={step === 2} onSaveLater={() => toast('Saved as draft')} onNext={next} />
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
