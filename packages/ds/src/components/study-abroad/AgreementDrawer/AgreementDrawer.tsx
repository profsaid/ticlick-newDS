import { useState } from 'react';
import { clsx } from 'clsx';
import { Button } from '@/components/atoms/Button';
import { SaSelect } from '../SaSelect';
import { SaField } from '../_shared/SaField';
import { SaIcon } from '../_shared/SaIcon';
import { commissionYears } from '../_shared/commission';
import { AGREEMENT_STATUS, AGREEMENT_TYPES, COUNTRIES, PAY_TERMS, REMINDERS, TODAY, addDays, d, fmtDate, type School } from '../_shared/saData';
import type { Agreement } from '../SchoolAgreement';
import { SaModal, SaTextArea } from './SaModal';
import { SaDatePicker } from './SaDatePicker';

export const emptyAgreement = (): Agreement => ({ type: '', aggregator: '', status: '', start: '', end: '', rem: '60 days before', comm: 'Percentage', rate: '', calc: '', term: '', docs: [], contact: { name: '', pos: '', email: '', phone: '' }, terms: '', notes: '', updated: null });

const COMM_LBL: [string, string][] = [['Percentage', '% of tuition fee'], ['Fixed Amount', 'Fixed amount'], ['None', 'No commission']];

export function validateAgreement(a: Agreement): Record<string, string> {
  const e: Record<string, string> = {};
  if (!a.type) e.type = 'Choose an agreement type.';
  if (a.type === 'Aggregator' && !(a.aggregator || '').trim()) e.aggregator = 'Choose the aggregator.';
  if (!a.status) e.status = 'Choose a status.';
  if (a.start && a.end && d(a.end) <= d(a.start)) e.end = 'Contract end must be after the start date.';
  commissionYears(a).forEach((v, i) => {
    const n = +String(v).replace(/,/g, '');
    if (a.comm === 'Percentage' && (v === '' || isNaN(n) || n <= 0 || n > 100)) e['rate' + i] = 'Enter a % between 1 and 100.';
    if (a.comm === 'Fixed Amount' && (v === '' || isNaN(n) || n <= 0)) e['rate' + i] = 'Enter the amount for this year.';
  });
  if (a.contact.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.contact.email)) e.email = 'Enter a valid email address.';
  return e;
}

/** File name and size as the app lists an uploaded document. */
export const agreementDoc = (f: File) => ({ name: f.name, size: f.size > 1e6 ? (f.size / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(f.size / 1e3)) + ' KB', date: TODAY.toISOString().slice(0, 10) });

interface TextProps { label: string; value: string; onChange: (v: string) => void; placeholder: string; type?: string; required?: boolean; error?: string; inputMode?: 'decimal'; suffix?: React.ReactNode }
function Text({ label, value, onChange, placeholder, type = 'text', required, error, inputMode, suffix }: TextProps) {
  return (
    <SaField label={label} required={required} error={error}>
      <div className="inp"><input type={type} aria-label={label} value={value} placeholder={placeholder} inputMode={inputMode} aria-invalid={error ? true : undefined} onChange={(e) => onChange(e.target.value)} />{suffix}</div>
    </SaField>
  );
}

export interface AgreementDrawerProps {
  school: Pick<School, 'id' | 'name' | 'country'>;
  /** The saved agreement, if any: the form starts from a copy of it. */
  agreement?: Agreement | null;
  aggregators: string[];
  onAddAggregator?: (name: string) => void;
  onClose: () => void;
  /** Save with a valid form. */
  onSave: (a: Agreement) => void;
  /** Save pressed while a field is wrong. */
  onInvalid?: () => void;
  inline?: boolean;
}

/** "Agreement · <school>" drawer: contract, commission per year, documents, contacts, terms and notes (`AgreementDrawer` + `AgreementForm`). Mount it to open it. */
export interface AgreementFormProps {
  school: Pick<School, 'id' | 'name' | 'country'>;
  agreement: Agreement;
  errors: Record<string, string>;
  /** Change fields of the agreement. */
  set: (patch: Partial<Agreement>) => void;
  aggregators: string[];
  onAddAggregator?: (name: string) => void;
}

/** The sections of an agreement (`AgreementForm`): used by the drawer and by step 3 of the catalog wizard. */
export function AgreementForm({ school: sch, agreement: a, errors, set, aggregators, onAddAggregator }: AgreementFormProps) {
  const [over, setOver] = useState(false);
  const setC = (p: Partial<Agreement['contact']>) => set({ contact: { ...a.contact, ...p } });
  const years = commissionYears(a);
  const setYears = (y: string[]) => set({ yrs: y, rate: y[0] });
  const addFile = (f?: File) => { if (f) set({ docs: [...a.docs, agreementDoc(f)] }); };
  return (
    <>
        <section className="card col g16">
          <div className="col g4"><h3 className="h20">Agreement · {sch.name}.</h3><span className="sub14 cap1st">how your agency works with this school, and for how long.</span></div>
          <SaSelect label="Agreement Type" required value={a.type} options={AGREEMENT_TYPES} placeholder="Select Type" error={errors.type} onChange={(v: string) => set({ type: v })} />
          <SaSelect label="Aggregator" required={a.type === 'Aggregator'} value={a.aggregator} options={aggregators} placeholder="Select aggregator" searchable clearable={!!a.aggregator} clearLabel="No aggregator" createLabel="Add Aggregator" onCreate={onAddAggregator} error={errors.aggregator}
            help={a.type && a.type !== 'Aggregator' ? 'Only needed when the agreement goes through an aggregator.' : undefined} onChange={(v: string) => set({ aggregator: v })} />
          <SaSelect label="Status" required value={a.status} options={AGREEMENT_STATUS} placeholder="Select status" error={errors.status} onChange={(v: string) => set({ status: v })} />
          <div className="grid3f">
            <SaDatePicker label="Contract Start" value={a.start} onChange={(v) => set({ start: v })} />
            <SaDatePicker label="Contract End" value={a.end} onChange={(v) => set({ end: v })} error={errors.end} />
            <SaSelect label="Reminder" value={a.rem} options={REMINDERS} onChange={(v: string) => set({ rem: v })} />
          </div>
          {a.end && a.rem && <span className="fhelp">A reminder will be created on {fmtDate(addDays(a.end, -(parseInt(a.rem) || 60)))}.</span>}
        </section>
        <section className="card col g16">
          <div className="col g4"><h3 className="h20">Commission</h3><span className="sub14 cap1st">what the school pays you for each enrolled student.</span></div>
          <div className="pills" role="tablist" aria-label="Commission type">
            {COMM_LBL.map(([id, label]) => <button type="button" key={id} role="tab" aria-selected={a.comm === id} className={clsx('pill', a.comm === id && 'on')} onClick={() => set({ comm: id, rate: '', yrs: [''] })}>{label}</button>)}
          </div>
          {a.comm === 'None' ? <span className="mut">No commission for this school.</span> : (
            <>
              <div className="col g4"><span className="t16 b5">Commission per year</span><span className="mut">The school pays you once for each year the student studies. Set how much each year.</span></div>
              {years.map((v, i) => (
                <div key={i} className="col g12 yearbox">
                  <div className="row jsb"><span className="t14 b5">Year {i + 1}</span>
                    {years.length > 1 && <button type="button" className="ydel" aria-label={'Delete year ' + (i + 1)} data-tip="Delete year" onClick={() => setYears(years.filter((_, j) => j !== i))}><SaIcon name="twotone/trash" size={24} color="var(--c-red-600)" /></button>}
                  </div>
                  <Text label={a.comm === 'Percentage' ? '% of tuition fee' : 'Commission amount (' + COUNTRIES[sch.country].currency + ')'} required value={v} inputMode="decimal" placeholder={a.comm === 'Percentage' ? 'e.g. 15' : 'e.g. 1,500'}
                    suffix={a.comm === 'Percentage' ? <span className="mut">%</span> : null} error={errors['rate' + i]} onChange={(nv) => { const y = years.slice(); y[i] = nv.replace(/[^\d.,]/g, ''); setYears(y); }} />
                  {a.comm === 'Percentage' && <span className="mut">of that year&apos;s tuition</span>}
                </div>
              ))}
              <div className="row"><Button variant="white" className="btn-s1" size="40" onClick={() => setYears([...years, ''])}>+ Add year</Button></div>
              <SaSelect label="Payment Term" value={a.term} options={PAY_TERMS} placeholder="Select term" onChange={(v: string) => set({ term: v })} />
            </>
          )}
        </section>
        <section className="card col g16">
          <div className="col g4"><h3 className="h20">Documents</h3><span className="sub14 cap1st">the signed agreement and anything that goes with it</span></div>
          {a.docs.map((doc, i) => (
            <div key={i} className="docrow">
              <span className="row g8"><SaIcon name="file-check" size={40} color="var(--c-grey-800)" /><span className="col"><span className="t14 b5">{doc.name}</span><span className="mut">{doc.size} · {fmtDate(doc.date)}</span></span></span>
              <button type="button" className="ydel" aria-label={'Delete ' + doc.name} data-tip="Delete" onClick={() => set({ docs: a.docs.filter((_, j) => j !== i) })}><SaIcon name="twotone/trash" size={24} color="var(--c-red-600)" /></button>
            </div>
          ))}
          <label className={clsx('drop', over && 'over')} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); addFile(e.dataTransfer.files[0]); }}>
            <SaIcon name="cloud-up" size={40} color="var(--c-grey-800)" />
            <span className="t"><b>Click to upload</b> or drag and drop</span><span className="s">PDF, Word or image · up to 10 MB</span>
            <input type="file" accept=".pdf,.doc,.docx,.png,.jpg" className="sr" onChange={(e) => { addFile(e.target.files?.[0]); e.target.value = ''; }} />
          </label>
        </section>
        <section className="card col g16">
          <div className="col g4"><h3 className="h20">Contacts at the school</h3><span className="sub14 cap1st">who to talk to about this agreement and who to send invoices to</span></div>
          <div className="grid2f">
            <Text label="Name" value={a.contact.name} onChange={(v) => setC({ name: v })} placeholder="enter name" />
            <Text label="Position" value={a.contact.pos} onChange={(v) => setC({ pos: v })} placeholder="enter position" />
            <Text label="Email" type="email" value={a.contact.email} onChange={(v) => setC({ email: v })} placeholder="Enter email" error={errors.email} />
            <Text label="Phone Number" type="tel" value={a.contact.phone} onChange={(v) => setC({ phone: v.replace(/[^\d+ ]/g, '') })} placeholder="Enter phone" />
          </div>
        </section>
        <section className="card col g16">
          <div className="col g4"><h3 className="h20">Terms &amp; Notes</h3><span className="sub14 cap1st">Anything your counsellors need to know before sending a student here.</span></div>
          <SaTextArea label="Key Terms" value={a.terms} onChange={(v) => set({ terms: v })} placeholder="e.g. Commission is paid once the student has enrolled and paid the first semester." />
          <SaTextArea label="Internal Notes" value={a.notes} onChange={(v) => set({ notes: v })} placeholder="e.g. Prefers complete applications with all certified translations attached." />
        </section>
    </>
  );
}

export function AgreementDrawer({ school: sch, agreement, aggregators, onAddAggregator, onClose, onSave, onInvalid, inline }: AgreementDrawerProps) {
  const [a, setA] = useState<Agreement>(() => structuredClone(agreement ?? emptyAgreement()));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (p: Partial<Agreement>) => { const na = { ...a, ...p }; setA(na); if (Object.keys(errors).length) setErrors(validateAgreement(na)); };
  const save = () => { const e = validateAgreement(a); setErrors(e); if (Object.keys(e).length) { onInvalid?.(); return; } onSave(a); };
  return (
    <SaModal drawer width={720} inline={inline} title={'Agreement · ' + sch.name} onClose={onClose}
      footer={<><Button onClick={save}>Save agreement</Button><Button variant="white" className="btn-s1" onClick={onClose}>Cancel</Button></>}>
      <div className="col g16 drwform">
        <AgreementForm school={sch} agreement={a} errors={errors} set={set} aggregators={aggregators} onAddAggregator={onAddAggregator} />
      </div>
    </SaModal>
  );
}
