import type { BuilderQuestion, BuilderSection } from '@/components/organisms/ApplicationBuilder';
import type { ProgramInfoValue } from '@/components/organisms/ProgramInfoForm';

/** Wizard samples: the prototype's own defaults (`S.wiz`, `S.core`) as the organisms take them. */
export const SUBS = ['Set up the basics', 'Build the program journey', 'Set the application questions', 'Choose required documents'];
export const EMPTY_INFO: ProgramInfoValue = { name: '', desc: '', ptype: '', country: '', city: '', countries: [], citySel: [], allYear: false, start: '', end: '', noPay: false, amount: '', images: [], plan: { unit: 'amt', items: [] } };
export const STAGES = ['Pre-departure orientation', 'Education Information', 'Passport Information', 'Language', 'Visa Stage'].map((name, i) => ({ id: i === 4 ? 'st-visa' : `s${i}`, name, desc: '' }));
/** Rules of the first stage (`S.wiz.stages[0].items`). */
export const RULES = [
  { name: 'Agreement', type: 'True/False' as const, opts: ['Signed', 'Sent'], pick: 0, req: true, vis: 'Public' as const },
  { name: 'Visa Result', type: 'True/False' as const, opts: ['Approved', 'Reject', 'Hold'], pick: 0, req: true, vis: 'Public' as const },
];
const mkQ = (id: string, o: Partial<BuilderQuestion> = {}): BuilderQuestion => ({ id, title: 'First installment', type: 'Multi Country', answers: [], ...o });
export const SECTIONS: BuilderSection[] = [
  { id: 's0', name: 'Personal Information', badge: 'Core', questions: [mkQ('q0', { kind: 'core', type: 'Date', answers: [] }), mkQ('q1', { kind: 'core', type: 'Date', answers: [], hidden: true }), mkQ('q2')] },
  { id: 's1', name: 'Education Information', badge: 'Core', questions: [] },
  { id: 's2', name: 'Passport Information', badge: 'Core', questions: [] },
  { id: 's3', name: 'Language', badge: 'Core', questions: [] },
  { id: 's4', name: 'New Section', questions: [mkQ('q3'), mkQ('q4')] },
  { id: 's5', name: 'Visa', stage: 'Visa Stage', questions: [mkQ('q5', { title: 'Do you have a valid visa?', type: 'Radio', answers: ['Yes', 'No'] })] },
];
/** Fixed documents of a new program (`mkDocs`). */
export const DOCS = ['Passport', 'University Transcripts', 'National ID'].map((n, i) => ({ id: `d${i}`, fixed: true, sysName: n, name: n, required: false }));
