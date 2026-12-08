// Page `SaCreateSchools` — one component per state; ../routes.tsx says which one each route renders.
import { WizardPage } from '@/components/templates/WizardPage';
import { WizardStepper, WizardPrevious, WizardNext } from '@/components/organisms/WizardFrame';
import { SchoolsStep } from '@/components/organisms/SchoolsStep';
import { SCHOOLS, SCHOOL_COUNTRIES } from '@/components/organisms/SchoolsStep/schoolsFixture';
import { SUBS } from '@crm/shared/wizard-samples';

/** `#sa/create/schools` — step 2 of the new Study Abroad program wizard. */
export const Default = () => (
    <WizardPage route="sa/create/schools" wizard={{ title: 'New Study Abroad Program', onBack: () => undefined, steps: <WizardStepper steps={['Program Info', 'Schools', 'Stages', 'Application', 'Documents']} current={1} done={[0]} subtitles={[SUBS[0], null, SUBS[1], SUBS[2], SUBS[3]]} />, footer: <><WizardPrevious /><WizardNext /></> }}>
      <SchoolsStep countries={SCHOOL_COUNTRIES} schools={SCHOOLS} country="DE" picked={[]} query="" />
    </WizardPage>
  );
