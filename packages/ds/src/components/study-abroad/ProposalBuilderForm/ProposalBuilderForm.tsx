import { Button } from '@/components/atoms/Button';
import { SaCheckbox as Checkbox } from '../_shared/SaCheckbox';
import { IconButton } from '@/components/atoms/IconButton';
import { SelectButton } from '@/components/atoms/SelectButton';
import { TextInput } from '@/components/atoms/TextInput';
import { Textarea } from '@/components/atoms/Textarea';
import { Banner } from '@/components/molecules/Banner';
import { EmptyState } from '@/components/molecules/EmptyState';
import { ProgramCard } from '../ProgramCard';
import { SaIcon } from '../_shared/SaIcon';
import { RATE_DATE, SCHOOL, type Program, type EligStudent } from '../_shared/saData';
import '../_shared/sa-base.css';
import './ProposalBuilderForm.css';

export const PROPOSAL_SECTIONS = ['Fees and total cost', 'Entry & English requirements', 'Scholarships', 'Campus life & housing', 'Show Recognition'];
export const PROPOSAL_CURRENCIES = ['Institution currency', 'EGP', 'EUR', 'USD', 'GBP'];
export const PROPOSAL_EXPIRY = [7, 14, 30, 60];

/** Draft held by the builder. */
export interface ProposalDraft {
  /** Student the proposal is for, or empty for a general proposal. */
  studentName?: string;
  title: string;
  intro: string;
  /** Id of the recommended program. */
  rec: string | null;
  /** Ticked "Include sections". */
  sections: string[];
  currency: string;
  /** Days until the link expires. */
  expires: number;
  /** Counsellor notes by program id. */
  notes: Record<string, string>;
}

export interface ProposalBuilderFormProps {
  draft: ProposalDraft;
  /** Programs in the proposal, in order. */
  programs: Program[];
  /** Student used for eligibility on each card. */
  student?: EligStudent | null;
  /** Error under the title (e.g. "Add a title."). */
  titleError?: string;
  /** Text shown after "Valid until" under the expiry, e.g. "30 Dec 2026". */
  validUntil?: string;
  /** Placeholder suggestions. */
  titlePlaceholder?: string;
  introPlaceholder?: string;
  onChange?: (patch: Partial<ProposalDraft>) => void;
  /** Move a program: index and direction. */
  onMove?: (index: number, dir: -1 | 1) => void;
  onRemove?: (id: string) => void;
  onAddMore?: () => void;
  /** Called when the "To" or currency/expiry select is pressed. */
  onOpenSelect?: (label: string) => void;
}

/** Proposal builder body: Info card, ordered program list with Recommend and notes, and the side cards "Include sections" and "Currency & expiry" (`ScreenBuilder` without shell and footer). */
export function ProposalBuilderForm({ draft: dr, programs, student, titleError, validUntil = '', titlePlaceholder, introPlaceholder, onChange, onMove, onRemove, onAddMore, onOpenSelect }: ProposalBuilderFormProps) {
  const set = (p: Partial<ProposalDraft>) => onChange?.(p);
  const toggleSection = (x: string) => set({ sections: dr.sections.includes(x) ? dr.sections.filter((y) => y !== x) : [...dr.sections, x] });
  return (
    <div className="sa-root split">
      <div className="col g16 f1 minw0">
        <section className="card col g16">
          <h2 className="h20">Info</h2>
          <div className="col g4">
            <span className="lbl14">To (optional)</span>
            <SelectButton value={dr.studentName} placeholder="Select Student" onClick={() => onOpenSelect?.('To')} />
            <span className="fhelp">{student ? 'Eligibility on each program is checked against ' + student.name.split(' ')[0] + "'s profile." : 'Leave empty to share one link with any student.'}</span>
          </div>
          <div className="col g4">
            <label className="lbl14" htmlFor="pb-title">Proposal Title <span className="req">*</span></label>
            <TextInput id="pb-title" value={dr.title} maxLength={120} placeholder={titlePlaceholder} error={!!titleError} onChange={(e) => set({ title: e.target.value })} />
            {titleError && <span className="ferr" role="alert">{titleError}</span>}
          </div>
          <div className="col g4">
            <label className="lbl14" htmlFor="pb-intro">Intro Message</label>
            <Textarea id="pb-intro" value={dr.intro} placeholder={introPlaceholder} rows={4} onChange={(e) => set({ intro: e.target.value })} />
          </div>
        </section>
        <section className="card col g16">
          <div className="row jsb"><h2 className="h20">Programs · {programs.length}</h2><Button variant="text" iconLeft="v:add" onClick={onAddMore}>Add more</Button></div>
          {programs.length ? programs.map((p, i) => {
            const rec = dr.rec === p.id;
            return (
              <div key={p.id} className="bitem">
                <div className="row jsb bhead">
                  <div className="col bmove">
                    <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => onMove?.(i, -1)}><SaIcon name="outline/arrow-up" size={16} color="var(--c-primary-1000)" /></button>
                    <span className="tnum">{i + 1}</span>
                    <button type="button" aria-label="Move down" disabled={i === programs.length - 1} onClick={() => onMove?.(i, 1)}><SaIcon name="outline/arrow-up" size={16} color="var(--c-primary-1000)" style={{ transform: 'rotate(180deg)' }} /></button>
                  </div>
                  <div className="row g10">
                    <button type="button" className={'recbtn' + (rec ? ' on' : '')} aria-pressed={rec} onClick={() => set({ rec: rec ? null : p.id })}><SaIcon name={rec ? 'bold/star' : 'outline/star'} size={20} />{rec ? 'Recommended' : 'Recommend'}</button>
                    <IconButton icon="v:trash" aria-label={'Remove ' + p.name} onClick={() => onRemove?.(p.id)} />
                  </div>
                </div>
                <ProgramCard program={p} school={SCHOOL[p.schoolId]} student={student} variant="builder" showRec={dr.sections.includes('Show Recognition')} note={dr.notes[p.id] ?? ''} onNote={(v) => set({ notes: { ...dr.notes, [p.id]: v } })} />
              </div>
            );
          }) : <EmptyState icon="v:note" title="No programs yet" description="Add programs from Program Finder to build this proposal." actions={<Button onClick={onAddMore}>Open Program Finder</Button>} />}
        </section>
      </div>
      <aside className="col g16 side-panel w490">
        <section className="card2 col g12">
          <h2 className="h18 b6">Include sections</h2>
          {PROPOSAL_SECTIONS.map((x) => <label key={x} className="row g8 ckrow"><Checkbox checked={dr.sections.includes(x)} onChange={() => toggleSection(x)} />{x}</label>)}
          <Banner layout="alert">Private fields (commission, contracts, internal notes) are never included.</Banner>
        </section>
        <section className="card2 col g12">
          <h2 className="h18 b6">Currency &amp; expiry</h2>
          <div className="col g4"><span className="lbl14">Currency</span><SelectButton value={dr.currency} onClick={() => onOpenSelect?.('Currency')} /><span className="fhelp">{dr.currency === 'Institution currency' ? 'Fees in each school’s currency, with EGP in brackets.' : 'Fees converted at the ' + RATE_DATE + ' rate.'}</span></div>
          <div className="col g4"><span className="lbl14">Link expires after</span><SelectButton value={dr.expires + ' days' + (dr.expires === 30 ? ' (default)' : '')} onClick={() => onOpenSelect?.('Link expires after')} /><span className="fhelp">Valid until {validUntil}.</span></div>
        </section>
      </aside>
    </div>
  );
}
