// Page `SaCreateSchools` — one component per state; ../routes.ts says which one each route renders.
import { SchoolsStep, type SchoolCommission } from '@/components/organisms/SchoolsStep';
import { SCHOOLS, SCHOOL_COUNTRIES } from '@/components/organisms/SchoolsStep/schoolsFixture';
import { commissionYears, type CommissionTerms } from '@/components/study-abroad/_shared/commission';
import { useResource } from '@crm/data';
import { toast } from '@crm/shared/toast/toast';
import { ExchangeWizardPage } from '@crm/shared/wizard/WizardShells';
import { patchSchools, schoolsOfWiz, useWiz } from '@crm/shared/wizard/wizardStore';

const CURRENCY: Record<string, string> = { DE: '€', FR: '€', IT: '€', NL: '€', ES: '€', IE: '€', GB: '£', HU: 'HUF ', MY: 'MYR ' };

/** The commission line of a school, from its agreement in Catalog Setup (prototype "wizard › Schools"). */
function commissionOf(a: CommissionTerms | undefined, country: string): SchoolCommission {
  if (!a) return { text: 'No agreement yet', none: true, noAgreement: true };
  if (a.comm === 'None') return { text: 'No commission', none: true };
  const fixed = a.comm !== 'Percentage';
  const years = commissionYears(a).filter((v) => v !== '');
  const cur = CURRENCY[country] ?? '€';
  return { text: `${fixed ? 'Fixed ' : ''}${years.map((v) => (fixed ? `${cur}${Number(v).toLocaleString('en-US')}` : `${v}%`)).join(' · ')}${fixed ? '' : ' of tuition'}${years.length > 1 ? ` · ${years.length} years` : ''}` };
}

function Step() {
  const w = useWiz();
  const s = schoolsOfWiz(w);
  const catalog = useResource('sa_finder__catalog').data as unknown as { agreements: Record<string, CommissionTerms> } | undefined;
  const inCountry = SCHOOLS.filter((x) => x[2] === s.cc).map((x) => x[0]);
  return (
    <SchoolsStep
      countries={SCHOOL_COUNTRIES} schools={SCHOOLS} country={s.cc} picked={s.pick} query={s.q}
      commission={(id) => commissionOf(catalog?.agreements[id], SCHOOLS.find((x) => x[0] === id)?.[2] ?? '')}
      onCountry={(c) => patchSchools((x) => { x.cc = c; x.q = ''; })}
      onQuery={(q) => patchSchools((x) => { x.q = q; })}
      onPick={(id, on) => patchSchools((x) => { x.pick = on ? [...x.pick, id] : x.pick.filter((y) => y !== id); })}
      onPickAll={(on) => patchSchools((x) => { x.pick = x.pick.filter((y) => !inCountry.includes(y)); if (on) x.pick.push(...inCountry); })}
      onClear={() => patchSchools((x) => { x.pick = x.pick.filter((y) => !inCountry.includes(y)); })}
      onFilter={() => toast('Filter — options are not designed in Figma')}
    />
  );
}

/** `#sa/create/schools` — step 2 of the new Study Abroad program wizard. */
export const Default = () => <ExchangeWizardPage step="schools">{() => <Step />}</ExchangeWizardPage>;
