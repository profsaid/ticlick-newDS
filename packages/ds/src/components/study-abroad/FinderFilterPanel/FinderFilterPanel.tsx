import { useState, type ReactNode } from 'react';
import { Avatar } from '@/components/atoms/Avatar';
import { SaCheckbox as Checkbox } from '../_shared/SaCheckbox';
import { IconButton } from '@/components/atoms/IconButton';
import { SelectButton } from '@/components/atoms/SelectButton';
import { TextInput } from '@/components/atoms/TextInput';
import { NumStepper } from '../NumStepper';
import { RangeSlider } from '../RangeSlider';
import { SaIcon } from '../_shared/SaIcon';
import { SaSelect, type SaSelectOption } from '../SaSelect';
import { ENG_BUCKETS, ENG_TESTS, MODES, MORE_FILTERS, DURATIONS, NATIONALITIES, RATINGS, FEATURES, STUDENT, STUDENTS, SUBJECTS, convert, egpShort } from '../_shared/saData';
import '../_shared/sa-base.css';
import './FinderFilterPanel.css';

export const WEEKS = ['1 Week', '2 Weeks', '3 Weeks', '4 Weeks', '5 Weeks', 'More Than 5 Weeks'];

/** Filter values held by the Finder page. */
export interface FinderFilterValues {
  /** Selected student id (pre-fills the Student Details section), or empty. */
  lead: string;
  maxEGP: number;
  intakes: string[];
  eng: string[];
  cities: string[];
  years: string[];
  fields: string[];
  language: string;
  express: boolean;
  fee: string;
  durations: string[];
  modes: string[];
  intakeStatus: string;
  subDeadline: string;
  depDeadline: string;
  institutions: string[];
  instType: string;
  ratings: string[];
  tat: string;
  nonPartner: boolean;
  more: string[];
  noPathway: boolean;
  features: string[];
  /** Student Details section. */
  nationality: string;
  residence: string;
  gpa: string;
  test: string;
  score: string;
  waiver: boolean;
  gap: number;
  backlogs: number;
  std: string;
  stdScore: string;
  field: string;
  missing: string[];
}

export const EMPTY_FINDER_FILTERS: FinderFilterValues = {
  lead: '', maxEGP: 2500000, intakes: [], eng: [], cities: [], years: [], fields: [], language: '', express: false, fee: '', durations: [], modes: [],
  intakeStatus: '', subDeadline: '', depDeadline: '', institutions: [], instType: '', ratings: [], tat: '', nonPartner: false, more: [], noPathway: false, features: [],
  nationality: '', residence: '', gpa: '', test: 'IELTS', score: '', waiver: false, gap: 0, backlogs: 0, std: '', stdScore: '', field: '', missing: [],
};

/** Option lists that depend on the pool of programs searched. With them the select fields open real searchable menus. */
export interface FinderFilterLists {
  /** Cities of the schools in the pool. */
  cities: string[];
  /** Subjects (fields of the programs) with the number of programs. */
  subjects: SaSelectOption[];
  /** Languages the programs are taught in. */
  languages: string[];
  /** Schools of the pool: value = school id, hint = city. */
  institutions: SaSelectOption[];
}

export interface FinderFilterPanelProps {
  /** Current filter values. */
  value: FinderFilterValues;
  /** Called with the changed keys. */
  onChange?: (patch: Partial<FinderFilterValues>) => void;
  /** Intake labels offered in the Intake section, e.g. "Sep 2027". */
  intakeOptions?: string[];
  /** Start years offered as chips. */
  yearOptions?: string[];
  /** Count shown next to each option (key `section:label`). Leave empty to hide counts. */
  counts?: Record<string, number>;
  /** Sections that start open. */
  initialOpen?: Partial<Record<'student' | 'base' | 'eng' | 'pref' | 'course' | 'inst' | 'feat', boolean>>;
  /** Called by "Reset". */
  onReset?: () => void;
  /** Called by "Ask Tia". */
  onAskTia?: () => void;
  /** Called by "Select Student". */
  onSelectStudent?: () => void;
  /** Called when a select-style field is pressed (its label). Used while `lists` is not given (closed fields). */
  onOpenSelect?: (label: string) => void;
  /** Gives the select fields their options: they then open searchable menus (the page). Leave out to draw them closed. */
  lists?: FinderFilterLists;
  /** Sections that are shown as the page shows them: the English section starts open unless `initialOpen.eng` is false. */
}

function Chips({ options, value, onChange, multi = true, label }: { options: string[]; value: string[] | string; onChange: (v: never) => void; multi?: boolean; label: string }) {
  const on = (o: string) => (multi ? (value as string[]).includes(o) : value === o);
  const pick = (o: string) => (multi ? ((value as string[]).includes(o) ? (value as string[]).filter((x) => x !== o) : [...(value as string[]), o]) : (value === o ? '' : o));
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map((o) => <button type="button" key={o} className={'chip2' + (on(o) ? ' on' : '')} aria-pressed={on(o)} onClick={() => onChange(pick(o) as never)}>{o}</button>)}
    </div>
  );
}

function FSec({ title, icon, count = 0, open, onToggle, children }: { title: string; icon?: string; count?: number; open: boolean; onToggle: () => void; children: ReactNode }) {
  return (
    <div className={'fsec' + (open ? '' : ' shut')}>
      <button type="button" className="ft" aria-expanded={open} onClick={onToggle}>
        <span className="row g6">{icon && <SaIcon name={icon} size={18} color="var(--c-grey-900)" />}{title}{count > 0 && <span className="pcount">{count}</span>}</span>
        <SaIcon name="chev" size={16} />
      </button>
      <div className="fb2">{children}</div>
    </div>
  );
}

type Sel = { options: (string | SaSelectOption)[]; multiple?: boolean; searchable?: boolean; clearable?: boolean; clearLabel?: string; onChange: (v: never) => void; raw?: string | string[] };

function Field({ label, value, placeholder = 'Select', onOpen, help, sel }: { label?: string; value?: string; placeholder?: string; onOpen?: (l: string) => void; help?: string; sel?: Sel }) {
  if (sel) {
    const common = { label, placeholder, options: sel.options, searchable: sel.searchable ?? true, clearable: sel.clearable, clearLabel: sel.clearLabel, help };
    return sel.multiple
      ? <SaSelect {...common} multiple value={(sel.raw ?? []) as string[]} onChange={sel.onChange as (v: string[]) => void} />
      : <SaSelect {...common} value={(sel.raw ?? '') as string} onChange={sel.onChange as (v: string) => void} />;
  }
  return (
    <div className="col g4">
      {label && <span className="lbl14">{label}</span>}
      <SelectButton value={value} placeholder={placeholder} onClick={() => onOpen?.(label ?? placeholder)} />
      {help && <span className="fhelp">{help}</span>}
    </div>
  );
}

function Toggle({ checked, label, onChange, tip }: { checked: boolean; label: string; onChange: (v: boolean) => void; tip?: string }) {
  return (
    <div className="togrow">
      <label className="row g8 togl">
        <input type="checkbox" role="switch" className="sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className={checked ? 'tog on' : 'tog'} aria-hidden="true" />{label}
      </label>
      {tip && <span title={tip} className="mut"><SaIcon name="outline/info-circle" size={16} /></span>}
    </div>
  );
}

/** Finder side panel: "Ask Tia" card, student picker, "Student Details", price slider and the collapsible filter sections (`FilterPanel`). */
export function FinderFilterPanel({ value: f, onChange, intakeOptions = ['Jan 2027', 'May 2027', 'Sep 2027', 'Jan 2028'], yearOptions = ['2027', '2028'], counts = {}, initialOpen, onReset, onAskTia, onSelectStudent, onOpenSelect, lists }: FinderFilterPanelProps) {
  const [open, setOpen] = useState({ student: true, base: true, eng: true, pref: true, course: false, inst: false, feat: false, ...initialOpen });
  const tg = (k: keyof typeof open) => setOpen({ ...open, [k]: !open[k] });
  const set = (patch: Partial<FinderFilterValues>) => onChange?.(patch);
  const arr = (k: 'intakes' | 'eng' | 'more', o: string) => set({ [k]: f[k].includes(o) ? f[k].filter((x) => x !== o) : [...f[k], o] });
  const count = (key: string) => (counts[key] != null ? <span className="n tnum mut">{counts[key]}</span> : null);
  const lead = f.lead ? STUDENT[f.lead] : undefined;
  const nStudent = [f.gpa, f.score, f.waiver, f.nationality, f.residence].filter(Boolean).length + (f.gap > 0 ? 1 : 0) + (f.backlogs > 0 ? 1 : 0) + (f.std ? 1 : 0) + (f.field ? 1 : 0) + f.missing.length;
  const nPref = f.cities.length + f.years.length + f.fields.length + (f.language ? 1 : 0);
  const nCourse = (f.express ? 1 : 0) + (f.fee ? 1 : 0) + f.durations.length + f.modes.length + (f.intakeStatus ? 1 : 0) + (f.subDeadline ? 1 : 0) + (f.depDeadline ? 1 : 0);
  const nInst = f.institutions.length + (f.instType ? 1 : 0) + f.ratings.length + (f.tat ? 1 : 0) + (f.nonPartner ? 1 : 0);
  const nFeat = f.features.length + (f.noPathway ? 1 : 0);
  const check = (k: 'intakes' | 'eng' | 'more', o: string, key: string) => (
    <label key={o} className="row jsb g8 ckrow"><span className="row g8"><Checkbox checked={f[k].includes(o)} onChange={() => arr(k, o)} />{o}</span>{count(key)}</label>
  );
  return (
    <div className="sa-root faside">
      <div className="fpanel tiap">
        <span className="t14 b5">Describe what are you looking for Tia for more help.</span>
        <button type="button" className="tia" onClick={onAskTia}><SaIcon name="tia" size={30} />Ask Tia</button>
      </div>
      <div className="fpanel">
        {lead ? (
          <div className="selstu on">
            <Avatar name={lead.name} size={36} />
            <span className="col f1 minw0"><b className="ell">{lead.name}</b><span className="mut t12">Details pre-filled from their profile</span></span>
            <IconButton icon="outline/add" variant="ghost" aria-label="Clear student" className="rot45" onClick={() => set({ lead: '' })} />
          </div>
        ) : (
          <div className="selstu">
            {lists ? (
              <SaSelect variant="pill" label={<span className="row g6"><SaIcon name="outline/add" size={20} color="var(--c-primary-1000)" />Select Student</span>} value="" searchable menuWidth={300} options={STUDENTS.map((x) => ({ value: x.id, label: x.name, hint: 'GPA ' + x.gpa.toFixed(1) + ' · IELTS ' + x.ielts.toFixed(1) }))} onChange={(v) => set({ lead: v })} />
            ) : (
              <button type="button" className="row g6 selbtn" onClick={onSelectStudent}><SaIcon name="outline/add" size={20} color="var(--c-primary-1000)" />Select Student</button>
            )}
            <span className="mut t12">We'll pre-fill the data from their profile</span>
          </div>
        )}
        <FSec title="Student Details" icon="outline/profile-circle" count={nStudent} open={open.student} onToggle={() => tg('student')}>
          <Field label="Nationality" value={f.nationality} placeholder="Search countries" onOpen={onOpenSelect} sel={lists && { options: NATIONALITIES, clearable: true, clearLabel: 'Clear', raw: f.nationality, onChange: (v: string) => set({ nationality: v }) as never }} />
          <Field label="Residence Country" value={f.residence} placeholder="Search countries" onOpen={onOpenSelect} sel={lists && { options: NATIONALITIES, clearable: true, clearLabel: 'Clear', raw: f.residence, onChange: (v: string) => set({ residence: v }) as never }} />
          <div className="col g8">
            <span className="lbl14">Academic Qualification · GPA</span>
            <span className="sfx"><TextInput value={f.gpa} placeholder="e.g. 3.2" inputMode="decimal" error={!!f.gpa && (+f.gpa > 4 || isNaN(+f.gpa))} onChange={(e) => set({ gpa: e.target.value.replace(/[^\d.]/g, '').slice(0, 4) })} /><span className="mut">/ 4.0</span></span>
            {!!f.gpa && (+f.gpa > 4 || isNaN(+f.gpa)) && <span className="ferr" role="alert">GPA is out of 4.0</span>}
          </div>
          <div className="col g8">
            <span className="lbl14">English Language Test</span>
            <div className="grid2s">{lists ? <SaSelect value={f.test} options={ENG_TESTS} onChange={(v) => set({ test: v, score: '' })} /> : <SelectButton value={f.test} onClick={() => onOpenSelect?.('English test')} />}<TextInput value={f.score} placeholder="Score" inputMode="decimal" onChange={(e) => set({ score: e.target.value.replace(/[^\d.]/g, '').slice(0, 5) })} /></div>
            <Toggle checked={f.waiver} label="Waiver" onChange={(v) => set({ waiver: v })} tip="English test waived (e.g. previous study in English)" />
          </div>
          <div className="col g8">
            <span className="lbl14">Standardized Test</span>
            <div className="grid2s">{lists ? <SaSelect value={f.std} placeholder="None" options={[{ value: '', label: 'None' }, 'GRE', 'GMAT']} onChange={(v) => set({ std: v, stdScore: '' })} /> : <SelectButton value={f.std} placeholder="None" onClick={() => onOpenSelect?.('Standardized test')} />}<TextInput value={f.stdScore} disabled={!f.std} placeholder={f.std === 'GMAT' ? '200–800' : f.std === 'GRE' ? '260–340' : 'Score'} inputMode="numeric" onChange={(e) => set({ stdScore: e.target.value.replace(/\D/g, '').slice(0, 3) })} /></div>
          </div>
          <Field label="Education background" value={f.field} help="Hides master's programs that don't accept this background." onOpen={onOpenSelect} sel={lists && { options: ['Engineering', 'Computer Science', 'Business', 'Social Sciences', 'Arts'], clearable: true, clearLabel: 'Clear', raw: f.field, onChange: (v: string) => set({ field: v }) as never }} />
          <NumStepper label="Study gap (years)" value={f.gap} max={10} tip="Years since last study. Hides programs that don't accept this gap." onChange={(v) => set({ gap: v })} />
          <NumStepper label="Backlog (failed courses)" value={f.backlogs} max={15} tip="Hides programs with a lower backlog limit." onChange={(v) => set({ backlogs: v })} />
          <Field label="Prerequisite subject missing" value={f.missing.join(', ')} onOpen={onOpenSelect} sel={lists && { options: SUBJECTS, multiple: true, raw: f.missing, onChange: (v: string[]) => set({ missing: v }) as never }} />
        </FSec>
      </div>
      <div className="fpanel">
        <div className="row jsb"><span className="t16 b5 c1000">Filters</span><button type="button" className="link" onClick={onReset}>Reset</button></div>
        <RangeSlider label="Tuition / year · in EGP" min={0} max={2500000} step={50000} value={f.maxEGP} onChange={(v) => set({ maxEGP: v })} format={(v) => (v >= 2500000 ? 'Any' : v === 0 ? 'EGP 0' : egpShort(v) + ' (€ ' + Math.round(convert(v, 'EGP', 'EUR') / 1000) + 'k)')} />
        <FSec title="Intake" count={f.intakes.length} open={open.base} onToggle={() => tg('base')}>{intakeOptions.map((o) => check('intakes', o, 'intakes:' + o))}</FSec>
        <FSec title="English test minimum" count={f.eng.length} open={open.eng} onToggle={() => tg('eng')}>{ENG_BUCKETS.map((b) => check('eng', b[0], 'eng:' + b[0]))}</FSec>
        <FSec title="Study Preference" icon="linear/menu-board" count={nPref} open={open.pref} onToggle={() => tg('pref')}>
          <Field label="Cities" value={f.cities.join(', ')} placeholder="Search cities" onOpen={onOpenSelect} sel={lists && { options: lists.cities, multiple: true, raw: f.cities, onChange: (v: string[]) => set({ cities: v }) as never }} />
          <div className="col g8"><span className="lbl14">Start Year</span><Chips label="Start year" options={yearOptions} value={f.years} onChange={(v) => set({ years: v })} /></div>
          <Field label="Subjects" value={f.fields.join(', ')} placeholder="Search subjects" onOpen={onOpenSelect} sel={lists && { options: lists.subjects, multiple: true, raw: f.fields, onChange: (v: string[]) => set({ fields: v }) as never }} />
          <Field label="Program's language" value={f.language} onOpen={onOpenSelect} sel={lists && { options: lists.languages, clearable: true, clearLabel: 'Any language', raw: f.language, onChange: (v: string) => set({ language: v }) as never }} />
        </FSec>
        <FSec title="Course Options" icon="linear/teacher" count={nCourse} open={open.course} onToggle={() => tg('course')}>
          <Toggle checked={f.express} label="Express Offer" onChange={(v) => set({ express: v })} />
          <div className="col g8"><span className="lbl14">Application Fee</span><Chips multi={false} label="Application fee" options={['Available', 'Not Available']} value={f.fee} onChange={(v) => set({ fee: v })} /></div>
          <div className="col g8"><span className="lbl14">Duration</span><Chips label="Duration" options={DURATIONS} value={f.durations} onChange={(v) => set({ durations: v })} /></div>
          <div className="col g8"><span className="lbl14">Mode Of Study</span><Chips label="Mode of study" options={MODES} value={f.modes} onChange={(v) => set({ modes: v })} /></div>
          <Field label="Intake status" value={f.intakeStatus} onOpen={onOpenSelect} sel={lists && { options: ['Open now', 'Opens soon'], clearable: true, clearLabel: 'Any status', raw: f.intakeStatus, onChange: (v: string) => set({ intakeStatus: v }) as never }} />
          <div className="col g8"><span className="lbl14">Application Submission Deadline</span><Chips multi={false} label="Application submission deadline" options={WEEKS} value={f.subDeadline} onChange={(v) => set({ subDeadline: v })} /></div>
          <div className="col g8"><span className="lbl14">Application Deposit Deadline</span><Chips multi={false} label="Application deposit deadline" options={WEEKS} value={f.depDeadline} onChange={(v) => set({ depDeadline: v })} /></div>
        </FSec>
        <FSec title="Institution" icon="linear/buildings" count={nInst} open={open.inst} onToggle={() => tg('inst')}>
          <Field label="Institution" value={f.institutions.join(', ')} placeholder="Search universities and colleges" onOpen={onOpenSelect} sel={lists && { options: lists.institutions, multiple: true, raw: f.institutions, onChange: (v: string[]) => set({ institutions: v }) as never }} />
          <Field label="Institution type" value={f.instType} onOpen={onOpenSelect} sel={lists && { options: ['Public', 'Private'], clearable: true, clearLabel: 'Any type', raw: f.instType, onChange: (v: string) => set({ instType: v }) as never }} />
          <div className="col g8"><span className="lbl14">Institution Rating</span><Chips label="Institution rating" options={RATINGS} value={f.ratings} onChange={(v) => set({ ratings: v })} /></div>
          <div className="col g8"><span className="lbl14">Max. Offer Turnaround Time (TAT)</span><Chips multi={false} label="Max offer turnaround" options={WEEKS} value={f.tat} onChange={(v) => set({ tat: v })} /></div>
          <Toggle checked={f.nonPartner} label="Include non-partner schools" onChange={(v) => set({ nonPartner: v })} tip="Also search schools that aren't in your agency catalog." />
        </FSec>
        <FSec title="Program feature" icon="bold/star" count={nFeat} open={open.feat} onToggle={() => tg('feat')}>
          {MORE_FILTERS.map((m) => check('more', m, 'more:' + m))}
          <Toggle checked={f.noPathway} label="Exclude pathway programs" onChange={(v) => set({ noPathway: v })} tip="Hides foundation / pathway programs." />
          <Chips label="Program feature" options={FEATURES} value={f.features} onChange={(v) => set({ features: v })} />
        </FSec>
      </div>
    </div>
  );
}
