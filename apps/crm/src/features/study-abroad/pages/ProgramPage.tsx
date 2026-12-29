// `ScreenProgram`: one program with its intakes, fees, entry requirements and a fit check.
import { useEffect, useState } from 'react';
import { clsx } from 'clsx';
import { SaModal, SaTextArea } from '@/components/study-abroad/AgreementDrawer';
import { AgencyCard } from '@/components/study-abroad/AgencyCard';
import { EligibilityChip } from '@/components/study-abroad/EligibilityChip';
import { IntakesTable } from '@/components/study-abroad/IntakesTable';
import { ProgramHeaderCard } from '@/components/study-abroad/ProgramHeaderCard';
import { REPORT_FIELDS } from '@/components/study-abroad/ReportDialog';
import { RequirementsCard } from '@/components/study-abroad/RequirementsCard';
import { SaEmptyState } from '@/components/study-abroad/SaEmptyState';
import { SaSelect } from '@/components/study-abroad/SaSelect';
import { SaIcon } from '@/components/study-abroad/_shared/SaIcon';
import { PROGRAM, RATE_DATE, SCHOOL, STUDENT, STUDENTS, TODAY, convert, costBreakdown, eligibility, fmtDate, intakeLong, money, upcoming, type Program } from '@/components/study-abroad/_shared/saData';
import { VIS_LABEL } from '../finder/catalog';
import { act, useSaApp } from '../finder/store';
import { Alert, Crumbs, Menu, Tabs, copyText } from './saUi';

const SECS = ['overview', 'intakes', 'fees', 'entry'];
const scroller = () => document.getElementById('scroller');
function scrollToSec(id: string) {
  const sc = scroller(); const el = document.getElementById('sec-' + id);
  if (sc && el) sc.scrollTo({ top: sc.scrollTop + el.getBoundingClientRect().top - sc.getBoundingClientRect().top - 72, behavior: 'smooth' });
}
/** The section on screen, for the tabs. */
function useScrollSpy(key: string) {
  const [cur, setCur] = useState(SECS[0]);
  useEffect(() => {
    const sc = scroller(); if (!sc) return undefined;
    const h = () => { let c = SECS[0]; SECS.forEach((id) => { const el = document.getElementById('sec-' + id); if (el && el.getBoundingClientRect().top - sc.getBoundingClientRect().top < 140) c = id; }); setCur(c); };
    sc.addEventListener('scroll', h, { passive: true }); h();
    return () => sc.removeEventListener('scroll', h);
  }, [key]);
  return cur;
}

/** "Report incorrect info" (`ReportModal`). */
export function Report({ subject, onClose }: { subject: string; onClose: () => void }) {
  const [f, setF] = useState('');
  const [t, setT] = useState('');
  const [err, setErr] = useState<{ f?: string; t?: string }>({});
  const submit = () => {
    const e: { f?: string; t?: string } = {};
    if (!f) e.f = 'Choose what is incorrect.';
    if (t.trim().length < 10) e.t = 'Tell us a bit more (at least 10 characters).';
    setErr(e);
    if (e.f || e.t) return;
    act.toast('Thanks — the Ticlick data team will review this within 2 working days.');
    onClose();
  };
  return (
    <div className="sa-screens"><SaModal title="Report incorrect info" subtitle={subject} width={520} onClose={onClose} footer={<><button type="button" className="btn btn-s1" onClick={onClose}>Cancel</button><button type="button" className="btn btn-primary" onClick={submit}>Send report</button></>}>
      <SaSelect label="What is incorrect?" required value={f} options={REPORT_FIELDS} error={err.f} onChange={(v: string) => setF(v)} />
      <SaTextArea label="Details" value={t} onChange={setT} max={600} placeholder="e.g. The 2027 tuition on the school website is € 6,500 per semester, not € 6,000." error={err.t} />
    </SaModal></div>
  );
}

function StartApplication({ p, onClose }: { p: Program; onClose: () => void }) {
  const s = useSaApp();
  const ups = upcoming(p);
  const [sid, setSid] = useState('');
  const [intake, setIntake] = useState(ups[0] ? ups[0].label : '');
  const [err, setErr] = useState<{ s?: string; i?: string }>({});
  const go = () => {
    const e: { s?: string; i?: string } = {};
    if (!sid) e.s = 'Choose a participant.';
    if (!intake) e.i = 'Choose an intake.';
    setErr(e);
    if (e.s || e.i) return;
    act.participant(sid, { applying: p.id, intake, status: 'Preparing documents', last: TODAY.toISOString().slice(0, 16) });
    onClose(); act.toast('Application started for ' + STUDENT[sid].name + ' · ' + p.name + ', ' + intake + '.'); act.go('participant-' + sid);
  };
  const fit = (id: string) => { const k = eligibility(p, STUDENT[id]).k; return k === 'meets' ? 'Meets requirements' : k === 'close' ? 'Close' : "Doesn't meet yet"; };
  return (
    <SaModal title="Start application" subtitle={p.name + ' · ' + SCHOOL[p.schoolId].name} width={520} onClose={onClose}
      footer={<><button type="button" className="btn btn-s1" onClick={onClose}>Cancel</button><button type="button" className="btn btn-primary" disabled={!ups.length} onClick={go}>Start application</button></>}>
      {ups.length ? (
        <>
          <SaSelect label="Participant" required searchable value={sid} error={err.s} options={s.participants.filter((x) => x.program === 'Study Abroad').map((x) => ({ value: x.id, label: STUDENT[x.id].name, hint: fit(x.id) }))} onChange={(v: string) => setSid(v)} />
          <SaSelect label="Intake" required value={intake} error={err.i} options={ups.map((i) => ({ value: i.label, label: intakeLong(i.label), hint: 'Deadline ' + fmtDate(i.deadline) }))} onChange={(v: string) => setIntake(v)} />
          {sid && <EligibilityChip eligibility={eligibility(p, STUDENT[sid])} />}
        </>
      ) : <Alert tone="error" icon="outline/danger">There are no open intakes for this program right now.</Alert>}
    </SaModal>
  );
}

export function ProgramPage({ id }: { id: string }) {
  const s = useSaApp();
  const p = PROGRAM[id];
  const [fit, setFit] = useState(s.finder.lead || '');
  const [app, setApp] = useState(false);
  const [rep, setRep] = useState(false);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [cur, setCur] = useState('inst');
  const active = useScrollSpy(id);
  if (!p) return <div className="sa-screens"><div className="page"><SaEmptyState title="Program not found"><button type="button" className="btn btn-primary" onClick={() => act.go('programs')}>Back to Programs</button></SaEmptyState></div></div>;
  const sc = SCHOOL[p.schoolId];
  const saved = s.saved.includes(p.id); const cmp = s.compare.includes(p.id); const added = s.added.includes(p.id);
  const cb = costBreakdown(p);
  const conv = (v: number) => (cur === 'inst' ? money(v, p.currency) : money(convert(v, p.currency, 'EGP'), 'EGP'));
  const fitSt = STUDENT[fit] || null; const el = fitSt ? eligibility(p, fitSt) : null;
  const entry = s.entryTab;
  const ENTRY: Record<string, (string | number)[][]> = {
    general: [['Required degree', p.req.degree], ['Field of previous degree', p.level === "Master's" ? p.field + ' or a closely related field' : 'Any — check subject prerequisites'], ['Minimum credits', p.req.credits ? p.req.credits + ' ECTS' : 'Not required'], ['Minimum GPA', 'GPA ' + p.req.gpa.toFixed(1) + ' / 4.0']],
    english: [['IELTS', p.req.ielts.toFixed(1), 'No band below ' + (p.req.ielts - 0.5).toFixed(1)], ['TOEFL IBT', p.req.toefl, 'Writing 20+'], ['PTE Academic', p.req.pte, 'No section below ' + (p.req.pte - 6)], ['Duolingo', p.req.duolingo, 'Taken in the last 2 years']],
    documents: p.docs.map((x) => [x]),
  };
  const agreement = s.agreements[sc.id];
  const inCat = s.catalog[sc.id];
  return (
    <div className="sa-screens">
      <div className="page soft p0">
        <div className="px24"><Crumbs items={[{ label: 'Schools', to: 'finder' }, { label: 'Program Finder', to: 'finder' }, { label: sc.name, to: 'school-' + sc.id }, { label: p.name }]} /></div>
        <div className="band">
          <ProgramHeaderCard program={p} school={sc} saved={saved} compared={cmp} added={added} compareCount={s.compare.length}
            onSave={() => act.save(p.id)} onCompare={() => act.compare(p.id)} onStartApplication={() => setApp(true)} onAdd={() => act.add(p.id)} onReport={() => setRep(true)} onOpenSchool={() => act.go('school-' + sc.id)}
            menu={<Menu label="More actions" width={200} items={[
              { label: 'Compare now', icon: 'outline/pause', disabled: s.compare.length < 2, onClick: () => act.go('compare') },
              { label: 'Open school', icon: 'linear/buildings', onClick: () => act.go('school-' + sc.id) },
              { label: 'Copy program link', icon: 'linear/link', onClick: () => copyText(location.href.split('#')[0] + '#program-' + p.id, 'Program link copied.') },
              null,
              { label: 'Report incorrect info', icon: 'outline/danger', danger: true, onClick: () => setRep(true) },
            ]} />} />
        </div>
        <Tabs className="stick" label="Program sections" value={active} onChange={scrollToSec} tabs={[{ id: 'overview', label: 'Overview' }, { id: 'intakes', label: 'Intakes' }, { id: 'fees', label: 'Fees & Total Cost' }, { id: 'entry', label: 'Entry Requirements' }]} />
        <div className="band">
          <div className="twocol">
            <div className="col g24 minw0">
              <section className="col g8" id="sec-overview">
                <h2 className="h18i">Program Overview</h2><p className="ptext">{p.overview}</p>
                <h3 className="h18i">Key Program Highlights</h3><ul className="ptext ul">{p.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
              </section>
              <div id="sec-intakes"><IntakesTable intakes={p.intakes} /></div>
              <section className="col g12" id="sec-fees">
                <div className="row jsb wrap g8"><h2 className="h18i">Fees and total cost</h2><Tabs variant="pill" label="Currency" value={cur} onChange={setCur} tabs={[{ id: 'inst', label: p.currency }, { id: 'egp', label: 'EGP' }]} /></div>
                <div className="mtable tscroll"><table className="tnum">
                  <thead><tr><th>Item</th><th>Amount</th><th>Per year</th></tr></thead>
                  <tbody>
                    {cb.rows.map((r) => <tr key={String(r[0])}><td>{r[0]}</td><td>{r[1]}</td><td>{r[2] != null && r[2] ? conv(r[2] as number) : '—'}</td></tr>)}
                    <tr className="tot"><td colSpan={2}>Estimated total first year</td><td>≈ {conv(cb.total)}</td></tr>
                  </tbody>
                </table></div>
                <span className="mut t12">Living and insurance are typical amounts for {sc.city}. EGP at the {RATE_DATE} rate.</span>
              </section>
              <section className="col g16" id="sec-entry">
                <h2 className="h18i">Entry Requirements</h2>
                <Tabs variant="pill" label="Requirement type" value={entry} onChange={(v) => act.ui({ entryTab: v })} tabs={[{ id: 'general', label: 'General Requirements' }, { id: 'english', label: 'English' }, { id: 'documents', label: 'Documents', count: p.docs.length }]} />
                {ENTRY[entry].map((x, i) => {
                  const k = entry + i; const on = !!open[k];
                  return (
                    <div key={k} className={clsx('acc', on && 'open')}>
                      <button type="button" aria-expanded={on} onClick={() => setOpen({ ...open, [k]: !on })}>{x[0]}<SaIcon name="outline/arrow-down" size={24} /></button>
                      <div className="ab" hidden={!on}>
                        {entry === 'english' ? <><span className="sc">Overall score <b>{x[1]}</b></span><span className="sc">{x[2]}</span></>
                          : entry === 'documents' ? <><span className="sc">Required</span><span className="sc">PDF</span>{/certificate|transcript/i.test(String(x[0])) && <span className="sc">Certified translation</span>}</>
                          : <span>{x[1]}</span>}
                      </div>
                    </div>
                  );
                })}
              </section>
            </div>
            <aside className="col g16">
              <RequirementsCard program={p} firstYearCost={cb.total}>
                <div className="col g12 fitbox">
                  <SaSelect label="Check fit for a student" value={fit} options={STUDENTS.map((x) => ({ value: x.id, label: x.name }))} searchable clearable clearLabel="Clear" placeholder="Choose a student" icon="outline/user-search" onChange={(v: string) => setFit(v)} />
                  {el && (
                    <div className="col g8">
                      <EligibilityChip eligibility={el} />
                      {el.items.map((i) => (
                        <div key={i.key} className="fitrow2">
                          <SaIcon name={i.ok ? 'outline/tick-circle' : 'outline/close-circle'} size={18} color={i.ok ? 'var(--c-green-500)' : i.soft ? 'var(--alertTx)' : 'var(--c-red-600)'} />
                          <span className="f1">{i.label}</span><span className="mut">{i.have} / {i.need}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </RequirementsCard>
              <section className="card2 col"><h3 className="h18">Post-study work rights</h3><span className="t16 mut">{p.psw}</span></section>
              <AgencyCard agreement={agreement} school={sc} visibility={inCat ? VIS_LABEL[inCat.visibility] : undefined} onAddAgreement={() => act.openSchool(sc.id, 'agreement')} />
            </aside>
          </div>
        </div>
        {app && <StartApplication p={p} onClose={() => setApp(false)} />}
        {rep && <Report subject={p.name + ' · ' + sc.name} onClose={() => setRep(false)} />}
      </div>
    </div>
  );
}
