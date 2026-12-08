import { clsx } from 'clsx';
import { Button } from '@/components/atoms/Button';
import { EligibilityChip } from '../EligibilityChip';
import { FreshnessTag } from '../FreshnessTag';
import { RecognitionTag } from '../RecognitionTag';
import { SaIcon } from '../_shared/SaIcon';
import { SaLogo } from '../_shared/SaLogo';
import {
  COUNTRIES, convert, durLabel, egpShort, eligibility, intakeLong, money, nextIntake, type EligStudent, type Program, type School,
} from '../_shared/saData';
import '../_shared/sa-base.css';
import './CrmProposalCard.css';

export interface CrmProposalCardProps {
  /** Program of the proposal. */
  program: Program;
  /** Its school. */
  school: School;
  /** Student the proposal was sent to (eligibility is checked against them). */
  student?: EligStudent | null;
  /** The student's answer: interested, not for me, or none yet. */
  answer?: 'yes' | 'no' | null;
  /** The program is the counsellor's recommendation (yellow frame with a star). */
  recommended?: boolean;
  /** Application already started for this program. */
  applied?: boolean;
  /** Counsellor's note and who wrote it. */
  note?: string;
  by?: string;
  /** How many times the student opened the program and asked questions about it. */
  views?: number;
  questions?: number;
  /** Show "Recognised in Egypt". */
  showRecognition?: boolean;
  /** Called by "Apply for student". */
  onApply?: () => void;
}

/** Program card inside a participant's Proposals tab: the student's reply, views, questions and "Apply for student" (`CrmProposalCard`). */
export function CrmProposalCard({ program: p, school: sc, student = null, answer = null, recommended, applied, note, by = '', views = 0, questions = 0, showRecognition = true, onApply }: CrmProposalCardProps) {
  const n = nextIntake(p);
  const card = (
    <article className="pc">
      <div className="row g12 ais">
        <span className="lg"><SaLogo school={sc} size={32} /></span>
        <div className="col g2 f1 minw0">
          <a className="sch" href={'#school-' + sc.id}>{sc.name}</a>
          <span className="row g2 wrap"><a className="pn" href={'#program-' + p.id}>{p.name}</a><span className="lv">· {p.level}</span></span>
          <span className="mt"><SaIcon name="bold/location" size={16} color="var(--c-grey-600)" />{sc.city}, {COUNTRIES[sc.country].name} · {durLabel(p.duration)} · {p.mode}</span>
        </div>
        {showRecognition && <RecognitionTag recognised={sc.recognised} />}
      </div>
      <div className="stats">
        <div className="col g2">
          <span className="l">Tuition / year</span>
          <span className="v">{p.tuition ? money(p.tuition, p.currency) : 'No tuition'}</span>
          {p.tuition && p.currency !== 'EGP' ? <span className="egpx">≈ {egpShort(convert(p.tuition, p.currency, 'EGP'))}</span> : null}
        </div>
        <div className="col g2"><span className="l">Next intake</span><span className="v">{n ? intakeLong(n.label) : '—'}</span></div>
        <div className="col g2"><span className="l">Application Fees</span><span className="v">{p.appFee ? money(p.appFee, p.currency) : 'No fee'}</span></div>
      </div>
      {note && <div className="note crm"><span className="h"><SaIcon name="outline/quote-up" size={16} />Note from {by}</span><p>{note}</p></div>}
      <div className="row jsb wrap g8"><EligibilityChip eligibility={eligibility(p, student)} /><FreshnessTag date={p.verified} /></div>
      <hr className="divider" />
      <div className="row jsb g16 wrap">
        <div className="row g12">
          {answer === 'yes' ? <span className="ia yes flat"><SaIcon name="bold/like" size={20} />Interested</span>
            : answer === 'no' ? <span className="ia nobg"><SaIcon name="bold/close-circle" size={20} />Not for me</span>
            : <span className="ia waiting"><SaIcon name="outline/clock" size={20} />No reply yet</span>}
        </div>
        <div className="row g12 wrap je">
          <span className="sa crm" data-tip={questions ? questions + ' question' + (questions > 1 ? 's' : '') + ' on WhatsApp' : 'No questions yet'}>
            <SaIcon name="outline/message-question" size={20} />Questions{questions > 0 && <span className="badge-n">{questions}</span>}
          </span>
          <span className="sa crm view" data-tip={'Viewed ' + views + ' time' + (views === 1 ? '' : 's')}>
            <SaIcon name="outline/eye" size={20} />Views{views > 0 && <span className="badge-n">x{views}</span>}
          </span>
          {applied
            ? <span className="sa applied"><SaIcon name="bold/tick-circle" size={20} />Applied</span>
            : <Button size="32" onClick={onApply}>Apply for student</Button>}
        </div>
      </div>
    </article>
  );
  return recommended ? (
    <div className={clsx('sa-root recw')}><div className="rh"><SaIcon name="bold/star" size={20} />Recommended</div>{card}</div>
  ) : <div className="sa-root">{card}</div>;
}
