import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Switch } from '@/components/atoms/Switch';
import { SelectButton } from '@/components/atoms/SelectButton';
import { Card } from '@/components/molecules/Card';
import { GeoSelect, type CitySel } from '@/components/molecules/GeoSelect';
import { FileDropzone, type DropzoneImage } from '@/components/molecules/FileDropzone';
import { RichTextEditor } from '@/components/molecules/RichTextEditor';
import { PaymentModeSegment, PaymentPlan, PLAN_HINT, type PaymentMode, type PaymentPlanProps, type PlanItem, type PlanUnit } from '@/components/molecules/PaymentPlan';

/** `flabel`: field label of the wizard cards. */
export function FieldLabel({ children }: { children: ReactNode }) {
  return <div className="text-sm font-medium text-grey-1000 mb-2">{children}</div>;
}

/** `errMsg`: red message with the info icon under a field. */
export function FieldError({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return (
    <div className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
      <Icon name="v:info" size={14} color="var(--c-red-600)" />
      {children}
    </div>
  );
}

export interface ProgramInfoValue {
  name: string;
  /** Description HTML. */
  desc: string;
  /** Program type (Exchange only). */
  ptype?: string;
  /** The chosen countries / cities as text (joined with ", "). */
  country?: string;
  city?: string;
  /** Countries and `[country, city]` pairs picked in the two multi-selects. */
  countries?: string[];
  citySel?: CitySel[];
  /** All year round: dates are disabled. */
  allYear?: boolean;
  start?: string;
  end?: string;
  /** "No payment" mode. */
  noPay?: boolean;
  /** Amount as typed (e.g. `2000$`). */
  amount?: string;
  /** Payment mode when not `noPay`. */
  mode?: Exclude<PaymentMode, 'none'>;
  /** Installments. */
  plan?: Pick<PaymentPlanProps, 'unit' | 'items'>;
  images?: DropzoneImage[];
  /** Red line under the media zone: files that were refused (wrong type / over 50 MB), joined with " · ". Cleared when a media file is removed. */
  mediaErr?: string;
  /** "This program includes" checkboxes (Exchange only). */
  inc?: { pl: boolean; visa: boolean; flight: boolean };
}

export type ProgramInfoErrors = Partial<Record<'name' | 'ptype' | 'country' | 'start' | 'end' | 'amount', string>> & { plan?: PaymentPlanProps['errors']; planSum?: boolean };

export interface ProgramInfoFormProps {
  /** Exchange program (all cards) or Study Abroad program (name, description, images only). */
  module?: 'exchange' | 'studyAbroad';
  value: ProgramInfoValue;
  errors?: ProgramInfoErrors;
  /** Any field changed; `patch` holds the changed keys. */
  onChange?: (patch: Partial<ProgramInfoValue>) => void;
  /** The Program Type select pressed; the app opens its menu. */
  onSelect?: (field: 'ptype') => void;
  /** Files chosen or dropped in "Program Media" (Exchange) / "Program Images" (Study Abroad). */
  onFiles?: (files: File[]) => void;
  /** Payment plan callbacks (see PaymentPlan). */
  planHandlers?: Pick<PaymentPlanProps, 'onCount' | 'onEven' | 'onFix' | 'onAdd' | 'onDelete' | 'onField' | 'onDueClick' | 'onStageClick' | 'onUnit'>;
}

const DESC_PH = 'e.g Up on the north Mediterranean coastline is Alexandria, with more pleasant temperatures and low rainfall, although slightly wetter than inland Egy…';
const INCLUDES: Array<['pl' | 'visa' | 'flight', string, string, string]> = [
  ['pl', 'Placements', 'Participants are matched with a host company.', 'vx:building'],
  ['visa', 'Visa Info', 'Visa status, interview and documents are tracked.', 'v:passport'],
  ['flight', 'Flight Info', 'Flight and arrival details are collected.', 'v:visa'],
];

function DateField({ label, value, error, disabled, onChange }: { label: string; value?: string; error?: string; disabled?: boolean; onChange?: (v: string) => void }) {
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"><Icon name="v:calendar" size={18} color="var(--c-grey-600)" /></span>
        <input type="date" className={clsx('inp !pl-11', error && '!border-red-600', disabled && 'opacity-50 cursor-not-allowed')} value={value ?? ''} disabled={disabled} aria-label={label} onChange={(e) => onChange?.(e.target.value)} />
      </div>
      <FieldError>{error}</FieldError>
    </div>
  );
}

/** Step 1 of the program wizard (`stepInfo`, `stepInfoSA`): name, description, type, location, dates, payments with installments, images and "This program includes". Body only, for the WizardFrame. */
export function ProgramInfoForm({ module = 'exchange', value: v, errors: e = {}, onChange, onSelect, onFiles, planHandlers }: ProgramInfoFormProps) {
  const set = (patch: Partial<ProgramInfoValue>) => onChange?.(patch);
  const nameField = (
    <>
      <FieldLabel>Program Name</FieldLabel>
      <input className={clsx('inp', e.name && '!border-red-600')} value={v.name} placeholder="Enter program Name" aria-label="Program Name" onChange={(x) => set({ name: x.target.value })} />
      <FieldError>{e.name}</FieldError>
      <RichTextEditor label="Program Description" max={5000} placeholder={DESC_PH} value={v.desc} onChange={(h) => set({ desc: h })} />
    </>
  );
  const exchange = module === 'exchange';
  const images = <FileDropzone media={exchange} error={exchange ? v.mediaErr : undefined} images={v.images ?? []} onFiles={onFiles} onRemoveImage={(i) => set({ images: (v.images ?? []).filter((_, k) => k !== i), ...(exchange ? { mediaErr: '' } : null) })} />;
  if (module === 'studyAbroad') {
    return (
      <div className="p-6 pb-10">
        <div className="wcard p-6">
          <div className="text-sm text-grey-600 mb-3">Program Info</div>
          {nameField}
          <div className="mt-4">
            <FieldLabel>Program Images</FieldLabel>
            {images}
          </div>
        </div>
      </div>
    );
  }
  const mode: PaymentMode = v.noPay ? 'none' : v.mode ?? 'full';
  const inc = v.inc ?? { pl: true, visa: true, flight: true };
  const setGeo = (countries: string[], citySel: CitySel[]) => set({ countries, citySel, country: countries.join(', '), city: citySel.map((x) => x[1]).join(', ') });
  const total = parseFloat(String(v.amount ?? '').replace(/[^0-9.]/g, '')) || 0;
  return (
    <div className="p-6 pb-10">
      <Card variant="field" title="Program Info">
        {nameField}
        <div className="mt-4">
          <FieldLabel>Program Type</FieldLabel>
          <SelectButton value={v.ptype} placeholder="Select program type" error={!!e.ptype} onClick={() => onSelect?.('ptype')} />
          <FieldError>{e.ptype}</FieldError>
        </div>
      </Card>
      <Card variant="field" title="Location Info">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel>Country</FieldLabel>
            <GeoSelect kind="country" countries={v.countries ?? []} citySel={v.citySel ?? []} error={e.country} onChange={setGeo} />
          </div>
          <div>
            <FieldLabel>City (optional)</FieldLabel>
            <GeoSelect kind="city" countries={v.countries ?? []} citySel={v.citySel ?? []} onChange={setGeo} />
          </div>
        </div>
      </Card>
      <div className="wcard p-6 mb-3">
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm text-grey-600">Date</div>
          <Switch label="All year round" checked={!!v.allYear} onChange={(on) => set({ allYear: on })} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <DateField label="Start Date" value={v.start} error={e.start} disabled={v.allYear} onChange={(x) => set({ start: x })} />
          <DateField label="End Date" value={v.end} error={e.end} disabled={v.allYear} onChange={(x) => set({ end: x })} />
        </div>
      </div>
      <div className="wcard p-6 mb-3">
        <div className="flex items-center justify-between gap-3 mb-1 flex-wrap">
          <div>
            <div className="text-sm text-grey-600">Payments</div>
            <div className="text-xs text-grey-600 mt-0.5">{PLAN_HINT[mode]}</div>
          </div>
          <PaymentModeSegment mode={mode} onMode={(m) => set(m === 'none' ? { noPay: true } : { noPay: false, mode: m })} />
        </div>
        <div className="mt-4">
          <FieldLabel>Amount</FieldLabel>
          <input
            className={clsx('inp', e.amount && !v.noPay && '!border-red-600', v.noPay && 'opacity-50 cursor-not-allowed')}
            value={v.noPay ? '' : v.amount ?? ''}
            placeholder={v.noPay ? 'No payment for this program' : 'e.g. 2000$'}
            disabled={v.noPay}
            aria-disabled={v.noPay ? true : undefined}
            aria-label="Amount"
            onChange={(x) => set({ amount: x.target.value })}
          />
          {v.noPay ? null : <FieldError>{e.amount}</FieldError>}
        </div>
        {mode === 'inst' && v.plan && (
          <PaymentPlan total={total} unit={v.plan.unit as PlanUnit} items={v.plan.items as PlanItem[]} errors={e.plan} sumError={e.planSum} maxDate={v.allYear ? undefined : v.end} {...planHandlers} />
        )}
      </div>
      <div className="wcard p-6 mb-3">
        <div className="text-sm text-grey-600 mb-3">Program Media</div>
        {images}
      </div>
      <div className="wcard p-6">
        <div className="text-sm text-grey-600">This program includes</div>
        <div className="text-xs text-grey-600 mt-0.5 mb-4">Choose the parts participants go through in this program.</div>
        <div className="grid grid-cols-3 gap-3">
          {INCLUDES.map(([k, l, d, ico]) => {
            const on = inc[k];
            return (
              <label key={k} className={clsx('rounded-xl border p-4 flex items-start gap-3 cursor-pointer transition', on ? 'border-primary-300 bg-primary-50' : 'border-primary-200 hover:bg-primary-50/50')}>
                <input type="checkbox" className="mt-0.5 w-[18px] h-[18px] rounded border-grey-300 text-primary-1000 focus:ring-primary-200" checked={on} onChange={(x) => set({ inc: { ...inc, [k]: x.target.checked } })} />
                <span className="flex-1 min-w-0">
                  <span className="flex items-center gap-2.5 text-sm font-semibold text-grey-1000">
                    <span className="w-8 h-8 rounded-lg bg-white border border-primary-200 inline-flex items-center justify-center shrink-0"><Icon name={ico} size={18} color="var(--c-primary-1000)" /></span>
                    {l}
                  </span>
                  <span className="block text-xs text-grey-600 mt-1">{d}</span>
                </span>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}
