import { Banner } from '@/components/molecules/Banner';
import { EligibilityChip } from '../EligibilityChip';
import { FreshnessTag } from '../FreshnessTag';
import { SaFlag } from '../_shared/SaFlag';
import { SaIcon } from '../_shared/SaIcon';
import { SaLogo } from '../_shared/SaLogo';
import levnturaImg from '../_shared/assets/levntura.webp';
import {
  COUNTRIES, RATE_DATE, SCHOLAR_TEXT, SCHOOL, compareRows, convert, costBreakdown, durLabel, egpShort, eligibility, fmtDate, initials, intakeLong, money, nextIntake,
  type EligStudent, type Program,
} from '../_shared/saData';
import '../_shared/sa-base.css';
import './ProposalView.css';

export type ProposalLang = 'en' | 'ar';

const T = {
  en: { prepared: 'Prepared for', valid: 'Valid until', programs: 'Programs', compare: 'Compare', diff: 'Show only difference', interested: 'I’m Interested', notForMe: 'Not for me', ask: 'Ask Question', view: 'View Program', hide: 'Hide details', apply: 'Apply to Program', applied: 'Applied', rec: 'Recommended', note: 'Note from', tuition: 'Tuition / year', intake: 'Next intake', fees: 'Application Fees', none: 'No fee', noTuition: 'No tuition', deadline: 'Deadline', recognised: 'Recognised in Egypt', councillor: 'Councillor', cost: 'Fees and total cost', req: 'Entry & English requirements', sch: 'Scholarships', life: 'Campus life & housing', total: 'Estimated total first year', foot: 'Fees in institution currency; EGP at the ' + RATE_DATE + ' exchange rate. Information was verified on the dates shown.', by: 'Prepared by Levntura · Powered by Ticlick', lang: 'العربية', expired: 'This proposal has expired. Ask your counsellor for a new link.' },
  ar: { prepared: 'مُعد لـ', valid: 'صالح حتى', programs: 'البرامج', compare: 'مقارنة', diff: 'إظهار الاختلافات فقط', interested: 'مهتم', notForMe: 'غير مناسب لي', ask: 'اسأل سؤال', view: 'عرض البرنامج', hide: 'إخفاء التفاصيل', apply: 'قدّم على البرنامج', applied: 'تم التقديم', rec: 'مُوصى به', note: 'ملاحظة من', tuition: 'المصروفات / سنة', intake: 'أقرب موعد التحاق', fees: 'رسوم التقديم', none: 'بدون رسوم', noTuition: 'بدون مصروفات', deadline: 'آخر موعد', recognised: 'معترف به في مصر', councillor: 'مستشار', cost: 'المصروفات والتكلفة الإجمالية', req: 'شروط القبول واللغة', sch: 'المنح', life: 'الحياة الجامعية والسكن', total: 'التكلفة التقديرية للسنة الأولى', foot: 'المصروفات بعملة الجامعة؛ والجنيه المصري بسعر صرف ' + RATE_DATE + '. تم التحقق من المعلومات في التواريخ الموضحة.', by: 'إعداد Levntura · بواسطة Ticlick', lang: 'English', expired: 'انتهت صلاحية هذا العرض. اطلب رابطًا جديدًا من مستشارك.' },
};
type Dict = (typeof T)['en'];

function shownMoney(amount: number, cur: string, pref: string): string {
  if (pref === 'Institution currency' || pref === cur) return money(amount, cur) + (cur !== 'EGP' ? ' · ≈ ' + egpShort(convert(amount, cur, 'EGP')) : '');
  return money(convert(amount, cur, pref), pref);
}

/** What the student sees of one proposal. */
export interface ProposalData {
  /** Counsellor who prepared it. */
  by: string;
  title: string;
  intro: string;
  /** Sections the counsellor ticked. */
  sections: string[];
  /** "Institution currency" or a currency code. */
  currency: string;
  /** Recommended program id. */
  rec?: string | null;
  /** Counsellor notes by program id. */
  notes?: Record<string, string>;
  /** Student answers by program id. */
  answers?: Record<string, 'yes' | 'no' | null>;
  /** Programs the student applied to. */
  applied?: Record<string, boolean>;
  /** "Valid until" text. */
  validUntil: string;
}

export interface SpCardProps {
  program: Program;
  proposal: ProposalData;
  /** Student the proposal is for (drives the eligibility line). */
  student?: EligStudent | null;
  lang?: ProposalLang;
  /** Details block open. */
  open?: boolean;
  onAnswer?: (id: string, value: 'yes' | 'no') => void;
  onAsk?: (program: Program) => void;
  onView?: (id: string) => void;
  onApply?: (program: Program) => void;
}

/** One program in the student's proposal: summary, stats, counsellor note, answers and the expandable details (`SpCard`). */
export function SpCard({ program: p, proposal: pr, student, lang = 'en', open, onAnswer, onAsk, onView, onApply }: SpCardProps) {
  const t: Dict = T[lang];
  const sc = SCHOOL[p.schoolId];
  const n = nextIntake(p);
  const ans = pr.answers?.[p.id];
  const applied = pr.applied?.[p.id];
  const rec = pr.rec === p.id;
  const sec = (k: string) => pr.sections.includes(k);
  const note = pr.notes?.[p.id];
  const el = student ? eligibility(p, student) : null;
  const cb = costBreakdown(p);
  const card = (
    <article className="spc">
      <div className="row g12 ais hrow">
        <span className="lg"><SaLogo school={sc} size={32} /></span>
        <div className="col g2 f1">
          <span className="sch">{sc.name}</span>
          <span className="pn">{p.name}</span>
          <span className="mt"><SaIcon name="bold/location" size={16} color="var(--c-grey-600)" />{sc.city}, {COUNTRIES[sc.country].name} · {p.level} · {durLabel(p.duration)} · {p.mode}</span>
        </div>
        {sec('Show Recognition') && sc.recognised && <span className="rec">✓ {t.recognised} <SaFlag code="EG" size={14} /></span>}
      </div>
      <div className="stats">
        <div className="col g2"><span className="l">{t.tuition}</span><span className="v">{p.tuition ? shownMoney(p.tuition, p.currency, pr.currency) : t.noTuition}</span></div>
        <div className="col g2"><span className="l">{t.intake}</span><span className="v">{n ? intakeLong(n.label) : '—'}</span>{n && <span className="x">{t.deadline} {fmtDate(n.deadline)}</span>}</div>
        <div className="col g2"><span className="l">{t.fees}</span><span className="v">{p.appFee ? shownMoney(p.appFee, p.currency, pr.currency) : t.none}</span></div>
      </div>
      {note && <div className="note"><span className="h"><SaIcon name="outline/quote-up" size={16} />{t.note} {pr.by}</span><p>{note}</p></div>}
      {el && <div className="row jsb wrap g8 fitrow"><EligibilityChip eligibility={el} /><FreshnessTag date={p.verified} /></div>}
      {open && (
        <div className="spdet">
          {sec('Fees and total cost') && (
            <div className="col g8"><b>{t.cost}</b>
              <div className="mtable tscroll"><table><tbody>
                {cb.rows.map((r) => <tr key={String(r[0])}><td>{r[0]}</td><td>{r[1]}</td></tr>)}
                <tr className="tot"><td>{t.total}</td><td>{shownMoney(cb.total, p.currency, pr.currency)}</td></tr>
              </tbody></table></div>
            </div>
          )}
          {sec('Entry & English requirements') && (
            <div className="col g8"><b>{t.req}</b>
              <div className="row g8 wrap"><span className="sc">{p.req.degree}</span><span className="sc">GPA <b>{p.req.gpa.toFixed(1)}</b></span><span className="sc">IELTS <b>{p.req.ielts.toFixed(1)}</b></span><span className="sc">TOEFL <b>{p.req.toefl}</b></span><span className="sc">Duolingo <b>{p.req.duolingo}</b></span></div>
            </div>
          )}
          {sec('Scholarships') && <div className="col g4"><b>{t.sch}</b><span>{p.scholarship ? SCHOLAR_TEXT + '.' : 'No scholarship listed for this program.'}</span></div>}
          {sec('Campus life & housing') && <div className="col g4"><b>{t.life}</b><span>{p.campus} campus · living costs about {money(COUNTRIES[sc.country].living / 12, p.currency)} / month in {sc.city}.</span></div>}
          <div className="col g4"><b>Post-study work</b><span>{p.psw}</span></div>
        </div>
      )}
      <hr className="divider spdiv" />
      <div className="row jsb g16 actsrow">
        <div className="row g12 lft">
          <button type="button" className={'ia yes' + (ans === 'yes' ? ' on' : '')} aria-pressed={ans === 'yes'} onClick={() => onAnswer?.(p.id, 'yes')}><SaIcon name={ans === 'yes' ? 'bold/like' : 'outline/like'} size={20} />{t.interested}</button>
          <button type="button" className={'ia no' + (ans === 'no' ? ' on' : '')} aria-pressed={ans === 'no'} onClick={() => onAnswer?.(p.id, 'no')}><SaIcon name="outline/add" size={20} className="rot45" />{t.notForMe}</button>
        </div>
        <div className="row g12 je rgt">
          <button type="button" className="sa" onClick={() => onAsk?.(p)}><SaIcon name="outline/message-question" size={20} />{t.ask}</button>
          <button type="button" className="sa view" aria-expanded={!!open} onClick={() => onView?.(p.id)}><SaIcon name="outline/eye" size={20} />{open ? t.hide : t.view}</button>
          {applied ? <span className="sa applied"><SaIcon name="bold/tick-circle" size={20} />{t.applied}</span> : <button type="button" className="sa apply" onClick={() => onApply?.(p)}>{t.apply}</button>}
        </div>
      </div>
    </article>
  );
  return rec ? <div className="recw"><div className="rh"><SaIcon name="bold/star" size={20} />{t.rec}</div>{card}</div> : card;
}

export interface SpCompareProps {
  programs: Program[];
  student?: EligStudent | null;
  lang?: ProposalLang;
  /** Show only the rows where programs differ. */
  diff?: boolean;
}

/** Side-by-side table of the programs in the proposal (`SpCompare`). */
export function SpCompare({ programs, student, lang = 'en', diff }: SpCompareProps) {
  const t: Dict = T[lang];
  const rows = compareRows(programs, student ?? null).filter((r) => !diff || r.diff);
  return (
    <div className="sa-root spcmp tscroll">
      <table>
        <thead><tr><th className="k">{t.programs}</th>{programs.map((p) => <th key={p.id}><div className="row g12"><span className="lg sm"><SaLogo school={SCHOOL[p.schoolId]} size={28} /></span><span className="col minw0"><span className="ell s">{SCHOOL[p.schoolId].name}</span><span className="ell n">{p.name}</span></span></div></th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r.k} className={r.diff ? 'd' : ''}><td className="k">{r.k === 'Study Level' ? 'Level' : r.k}</td>{programs.map((p, i) => <td key={p.id}>{r.elig ? <EligibilityChip eligibility={r.elig[i]} short /> : r.vals[i]}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export interface ProposalViewProps {
  proposal: ProposalData;
  programs: Program[];
  /** Student the proposal is prepared for. */
  student?: EligStudent | null;
  lang?: ProposalLang;
  tab?: 'programs' | 'compare';
  /** "Show only difference" switch on the Compare tab. */
  diff?: boolean;
  /** Program ids whose details are open. */
  open?: Record<string, boolean>;
  /** The link has expired. */
  expired?: boolean;
  onLang?: (lang: ProposalLang) => void;
  onTab?: (tab: 'programs' | 'compare') => void;
  onDiff?: (value: boolean) => void;
  onAnswer?: (id: string, value: 'yes' | 'no') => void;
  onAsk?: (program: Program) => void;
  onView?: (id: string) => void;
  onApply?: (program: Program) => void;
}

/** Student-facing proposal page (Levntura logo, language switch, counsellor message, Programs and Compare tabs), English or Arabic (`ProposalView`). */
export function ProposalView({ proposal: pr, programs, student, lang = 'en', tab = 'programs', diff, open = {}, expired, onLang, onTab, onDiff, onAnswer, onAsk, onView, onApply }: ProposalViewProps) {
  const t: Dict = T[lang];
  return (
    <div className="sa-root spwrap" dir={lang === 'ar' ? 'rtl' : 'ltr'} lang={lang}>
      <div className="hdr"><div className="in">
        <img src={levnturaImg} alt="Levntura" className="lvlogo" />
        <button type="button" className="langb" onClick={() => onLang?.(lang === 'en' ? 'ar' : 'en')}><SaIcon name="outline/global" size={20} />{t.lang}</button>
      </div></div>
      <div className="body">
        {expired && <Banner tone="danger" layout="alert">{t.expired}</Banner>}
        <div className="row jsb wrap g8">
          {student && <span className="chipb"><SaIcon name="outline/profile-circle" size={20} />{t.prepared} {student.name}</span>}
          <span className="chipb r"><SaIcon name="outline/clock" size={20} />{t.valid} {pr.validUntil}</span>
        </div>
        <h1>{pr.title}</h1>
        <div className="msg">
          <div className="row g8">
            <span className="spav">{initials(pr.by)}</span>
            <div className="col"><span className="row g8"><span className="mname">{pr.by}</span><span className="row g8 mico"><SaIcon name="linear/message" size={20} /><SaIcon name="linear/whatsapp" size={20} /></span></span><span className="mrole">{t.councillor}</span></div>
          </div>
          <p>{pr.intro}</p>
        </div>
        <div className="row jsb wrap g8">
          <div className="pills" role="tablist">
            {(['programs', 'compare'] as const).map((v) => (
              <button key={v} type="button" role="tab" aria-selected={tab === v} tabIndex={tab === v ? 0 : -1} className={tab === v ? 'pill on' : 'pill'} onClick={() => onTab?.(v)}>{t[v]}</button>
            ))}
          </div>
          {tab === 'compare' && (
            <label className="row g8 togl">
              <input type="checkbox" role="switch" className="sr" checked={!!diff} onChange={(e) => onDiff?.(e.target.checked)} />
              <span className={diff ? 'tog on' : 'tog'} aria-hidden="true" />{t.diff}
            </label>
          )}
        </div>
        {tab === 'compare'
          ? <SpCompare programs={programs} student={student} lang={lang} diff={diff} />
          : <div className="col g16">{programs.map((p) => <SpCard key={p.id} program={p} proposal={pr} student={student} lang={lang} open={!!open[p.id]} onAnswer={onAnswer} onAsk={onAsk} onView={onView} onApply={onApply} />)}</div>}
      </div>
      <div className="foot">{t.foot}<br />{t.by}</div>
    </div>
  );
}
