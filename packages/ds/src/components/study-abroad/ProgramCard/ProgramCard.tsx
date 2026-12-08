import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { TextInput } from '@/components/atoms/TextInput';
import { EligibilityChip } from '../EligibilityChip';
import { FreshnessTag } from '../FreshnessTag';
import { RecognitionTag } from '../RecognitionTag';
import { SaFlag } from '../_shared/SaFlag';
import { SaIcon } from '../_shared/SaIcon';
import { SaLogo } from '../_shared/SaLogo';
import aggImg from '../_shared/assets/agg.webp';
import {
  COUNTRIES, convert, durLabel, egpShort, eligibility, intakeLong, money, nextIntake, type EligStudent, type Program, type School,
} from '../_shared/saData';
import '../_shared/sa-base.css';
import './ProgramCard.css';

export interface ProgramCardProps {
  /** Program shown. */
  program: Program;
  /** School of the program. */
  school: School;
  /** Student whose fit is checked; without one the chip says "Check Eligibility". */
  student?: EligStudent | null;
  /** `finder` = results list · `builder` = inside the proposal builder (no actions row) · `school` = on the school page. */
  variant?: 'finder' | 'builder' | 'school';
  /** Text of the personal note field (builder only). */
  note?: string;
  /** Called when the note changes; the field is drawn only when this is given. */
  onNote?: (value: string) => void;
  /** Show "Recognised in Egypt". */
  showRec?: boolean;
  /** The program is saved. */
  saved?: boolean;
  /** The program is in the compare tray. */
  compared?: boolean;
  /** The program is in the proposal tray. */
  added?: boolean;
  /** The school is in the agency catalog (finder shows "Not in your catalog" when not). */
  inCatalog?: boolean;
  /** Aggregator name when the agreement goes through one. */
  aggregator?: string;
  /** What the search text matched when it is not in the name, e.g. `{ query: 'germany', field: 'country', value: 'Germany' }`. */
  matchedBy?: { query: string; field: string; value: string };
  /** Called by "Save". */
  onSave?: () => void;
  /** Called by "Compare". */
  onCompare?: () => void;
  /** Called by "Add to proposal". */
  onAdd?: () => void;
  /** Called when the school logo is pressed. */
  onOpenSchool?: () => void;
  /** Extra content after the stats (e.g. a banner). */
  children?: ReactNode;
}

/** Program result card: school, program, key figures, eligibility, freshness and the Save / Compare / Add actions (`ProgramCard`). */
export function ProgramCard({
  program: p, school: sc, student = null, variant = 'finder', note, onNote, showRec = true, saved, compared, added, inCatalog = true,
  aggregator, matchedBy, onSave, onCompare, onAdd, onOpenSchool, children,
}: ProgramCardProps) {
  const n = nextIntake(p);
  const el = eligibility(p, student);
  return (
    <article className="sa-root pc" aria-label={p.name + ' at ' + sc.name}>
      {!inCatalog && variant === 'finder' && <span className="nonp">Not in your catalog</span>}
      <div className="row g12 ais">
        <span className="lgw">
          <button type="button" className="lg" onClick={onOpenSchool} aria-label={'Open ' + sc.name}><SaLogo school={sc} size={32} /></button>
          {aggregator && (
            <span className="aggb" tabIndex={0} data-tip={aggregator} aria-label={'Through aggregator ' + aggregator}><img src={aggImg} alt="" /></span>
          )}
        </span>
        <div className="col g2 f1">
          <a className="sch" href={'#school-' + sc.id}>{sc.name}</a>
          <span className="row g2 wrap"><a className="pn" href={'#program-' + p.id}>{p.name}</a><span className="lv">· {p.level}</span></span>
          <span className="mt">
            <SaIcon name="bold/location" size={16} color="var(--c-grey-600)" />
            {p.campus !== sc.city ? p.campus + ', ' : ''}{sc.city}, {COUNTRIES[sc.country].name} <SaFlag code={sc.country} size={14} /> · {durLabel(p.duration)} · {p.mode}{p.schedule === 'Part-time' ? ' · Part-time' : ''}
          </span>
          {matchedBy && variant === 'finder' && <span className="mwhy">Matches “{matchedBy.query}” in {matchedBy.field}: <b>{matchedBy.value}</b></span>}
        </div>
        {showRec && <RecognitionTag recognised={sc.recognised} />}
      </div>
      <div className="stats">
        <div className="col g2">
          <span className="l">Tuition / year</span>
          <span className="v">{p.tuition ? money(p.tuition, p.currency) : 'No tuition'}</span>
          {p.tuition && p.currency !== 'EGP' ? <span className="egpx">≈ {egpShort(convert(p.tuition, p.currency, 'EGP'))}</span> : null}
        </div>
        <div className="col g2"><span className="l">Next intake</span><span className="v">{n ? intakeLong(n.label) : 'No open intake'}</span></div>
        <div className="col g2">
          <span className="l">Application Fees</span>
          <span className="v">{p.appFee ? money(p.appFee, p.currency) + ' fees' : 'No fee'}</span>
          {p.scholarship && <span className="x">Scholarship available</span>}
        </div>
      </div>
      {children}
      {onNote && <TextInput value={note ?? ''} onChange={(e) => onNote(e.target.value)} placeholder="Write personal note about this program (optional)" maxLength={300} />}
      <div className="row jsb wrap g8">
        <EligibilityChip eligibility={el} />
        <FreshnessTag date={p.verified} />
      </div>
      {variant !== 'builder' && (
        <>
          <hr className="divider" />
          <div className="row jsb g16 wrap cardacts">
            <div className="row g24">
              <button type="button" className={clsx('cact', saved && 'on')} aria-pressed={!!saved} onClick={onSave}>
                <SaIcon name={saved ? 'bold/archive' : 'outline/archive'} size={20} />{saved ? 'Saved' : 'Save'}
              </button>
              <button type="button" className={clsx('cact', compared && 'on')} aria-pressed={!!compared} onClick={onCompare}>
                <SaIcon name={compared ? 'bold/pause' : 'outline/pause'} size={20} />Compare
              </button>
            </div>
            <button type="button" className={clsx('addp', added && 'added')} aria-pressed={!!added} onClick={onAdd}>
              {added ? <><SaIcon name="bold/tick-circle" size={16} />Added</> : <><SaIcon name="plus" size={16} />Add to proposal</>}
            </button>
          </div>
        </>
      )}
    </article>
  );
}
