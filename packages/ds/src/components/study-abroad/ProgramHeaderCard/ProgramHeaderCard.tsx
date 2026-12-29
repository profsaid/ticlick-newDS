import { clsx } from 'clsx';
import { Button } from '@/components/atoms/Button';
import { FreshnessTag } from '../FreshnessTag';
import { RecognitionTag } from '../RecognitionTag';
import { SaIcon } from '../_shared/SaIcon';
import { SaLogo } from '../_shared/SaLogo';
import { COUNTRIES, convert, durLabel, egpShort, fmtDate, intakeLong, money, nextIntake, type Program, type School } from '../_shared/saData';
import '../_shared/sa-base.css';
import './ProgramHeaderCard.css';

export interface ProgramHeaderCardProps {
  /** Program shown. */
  program: Program;
  /** Its school. */
  school: School;
  /** Saved / in the compare tray / in the proposal tray. */
  saved?: boolean;
  compared?: boolean;
  added?: boolean;
  /** Programs currently in the compare tray (count badge on "Compare"). */
  compareCount?: number;
  /** Handlers. */
  onSave?: () => void;
  onCompare?: () => void;
  onStartApplication?: () => void;
  onAdd?: () => void;
  onReport?: () => void;
  onOpenSchool?: () => void;
  /** The "More actions" button with its menu; without it a plain button is drawn. */
  menu?: React.ReactNode;
}

/** White card at the top of the program page: school, program, facts, figures, freshness and the Save / Compare / Start application / Add to proposal actions (`ScreenProgram` header). */
export function ProgramHeaderCard({ program: p, school: sc, saved, compared, added, compareCount = 0, onSave, onCompare, onStartApplication, onAdd, onReport, onOpenSchool, menu }: ProgramHeaderCardProps) {
  const n = nextIntake(p);
  const meta: [string, string][] = [
    ['bold/location', p.campus + ', ' + COUNTRIES[sc.country].name], ['bold/bill', 'Taught in ' + p.language], ['bold/clock', durLabel(p.duration)], ['bold/tag-user', p.mode], ['bold/tag-user', p.schedule],
  ];
  return (
    <div className="sa-root pc shadowc">
      <div className="row g12 ais">
        <button type="button" className="lg" onClick={onOpenSchool} aria-label={'Open ' + sc.name}><SaLogo school={sc} size={32} /></button>
        <div className="col g4 f1 minw0">
          <div className="row jsb ais g8 wrap">
            <div className="col g2">
              <a className="sch" href={'#school-' + sc.id}>{sc.name}</a>
              <span className="row g2 wrap"><h1 className="pnh">{p.name}</h1><span className="lv">· {p.level}</span></span>
            </div>
            <RecognitionTag recognised={sc.recognised} />
          </div>
          <div className="row g8 wrap">
            {meta.map((m) => <span key={m[1]} className="mpill"><SaIcon name={m[0]} size={16} color="var(--c-grey-800)" />{m[1]}</span>)}
          </div>
        </div>
      </div>
      <div className="stats">
        <div className="col g2">
          <span className="l">Tuition / year</span>
          <span className="v">{p.tuition ? money(p.tuition, p.currency) : 'No tuition'}</span>
          {p.tuition > 0 && <span className="x">≈ {egpShort(convert(p.tuition, p.currency, 'EGP'))}</span>}
        </div>
        <div className="col g2">
          <span className="l">Next intake</span>
          <span className="v">{n ? intakeLong(n.label) : 'No open intake'}</span>
          {n && <span className="x">Deadline {fmtDate(n.deadline)}</span>}
        </div>
        <div className="col g2"><span className="l">Application Fees</span><span className="v">{p.appFee ? money(p.appFee, p.currency) + ' fees' : 'No fee'}</span></div>
      </div>
      <div className="row jsb wrap g8">
        <FreshnessTag date={p.verified} label={'Last verified ' + fmtDate(p.verified)} />
        <button type="button" className="row g4 mutbtn" onClick={onReport}><SaIcon name="outline/danger" size={16} />Report incorrect info</button>
      </div>
      <hr className="divider" />
      <div className="row jsb g16 wrap">
        <div className="row g24">
          <button type="button" className={clsx('cact', saved && 'on')} aria-pressed={!!saved} onClick={onSave}>
            <SaIcon name={saved ? 'bold/archive' : 'outline/archive'} size={20} />{saved ? 'Saved' : 'Save'}
          </button>
          <button type="button" className={clsx('cact', compared && 'on')} aria-pressed={!!compared} onClick={onCompare}>
            <SaIcon name={compared ? 'bold/pause' : 'outline/pause'} size={20} />Compare{compareCount > 0 && <span className="pcount">{compareCount}</span>}
          </button>
        </div>
        <div className="row g8 wrap">
          <Button variant="white" size="40" className="btn-s1" iconLeft="v:add" onClick={onStartApplication}>Start application</Button>
          <button type="button" className={clsx('addp tall', added && 'added')} aria-pressed={!!added} onClick={onAdd}>
            {added ? <><SaIcon name="bold/tick-circle" size={16} />Added</> : <><SaIcon name="plus" size={16} />Add to proposal</>}
          </button>
          {menu ?? <button type="button" className="sq40" aria-label="More actions"><SaIcon name="linear/more" size={24} /></button>}
        </div>
      </div>
    </div>
  );
}
