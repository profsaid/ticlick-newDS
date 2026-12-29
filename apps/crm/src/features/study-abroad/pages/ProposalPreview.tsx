// `ScreenProposal`: the proposal as the student sees it, on desktop or in a phone frame (`preview` = the draft, `proposal-<id>` = a sent one).
import { useState } from 'react';
import { SaModal, SaTextArea } from '@/components/study-abroad/AgreementDrawer';
import { ProposalView, type ProposalLang } from '@/components/study-abroad/ProposalView';
import { SaEmptyState } from '@/components/study-abroad/SaEmptyState';
import { SaIcon } from '@/components/study-abroad/_shared/SaIcon';
import { PROGRAM, SCHOOL, STUDENT, TODAY, addDays, daysFrom, fmtDate, type Program } from '@/components/study-abroad/_shared/saData';
import { act, defaultIntro, defaultTitle, getSaApp, useSaApp, type Proposal } from '../finder/store';

const APPLY = { en: 'Apply to Program', ar: 'قدّم على البرنامج' };
const ASK = { en: 'Ask Question', ar: 'اسأل سؤال' };

export function ProposalPreview() {
  const s = useSaApp();
  const id = s.route.name === 'proposal' ? s.route.id : null;
  const [lang, setLang] = useState<ProposalLang>('en');
  const [local, setLocal] = useState<{ answers: Proposal['answers']; applied: Proposal['applied'] }>({ answers: {}, applied: {} });
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [ask, setAsk] = useState<Program | null>(null);
  const [q, setQ] = useState('');
  const [applyP, setApplyP] = useState<Program | null>(null);
  const pr = id ? s.proposals.find((x) => x.id === id) : { ...s.draft, id: 'draft', by: 'Ahmed Mashaikh', answers: {}, applied: {}, sentAt: '', link: '', views: 0, programViews: {}, questions: {} } as Proposal;
  const mob = s.device === 'mobile';
  if (!pr || !pr.items.length) {
    return (
      <div className="sa-screens"><div className="page">
        <SaEmptyState title="Nothing to preview" text="Add programs to a proposal first."><button type="button" className="btn btn-primary" onClick={() => act.go('finder')}>Open Program Finder</button></SaEmptyState>
      </div></div>
    );
  }
  const live = !!id;
  const by = pr.by.split(' ')[0];
  const answers = live ? pr.answers : { ...pr.answers, ...local.answers };
  const applied = live ? pr.applied : { ...pr.applied, ...local.applied };
  const back = () => {
    if (!id) act.go('builder');
    else if (getSaApp().participants.some((x) => x.id === pr.studentId)) act.go('participant-' + pr.studentId);
    else history.back();
  };
  const answer = (pid: string, v: 'yes' | 'no') => {
    if (live) act.proposal(pr.id, (x) => { x.answers[pid] = x.answers[pid] === v ? null : v; });
    else setLocal((l) => ({ ...l, answers: { ...l.answers, [pid]: l.answers[pid] === v ? null : v } }));
    const now = answers[pid] === v ? null : v;
    if (now) act.toast(now === 'yes' ? by + ' will be notified that you’re interested.' : 'Thanks — ' + by + ' will suggest other options.', 'info');
  };
  const onView = (pid: string) => {
    setOpen((o) => ({ ...o, [pid]: !o[pid] }));
    if (live && !open[pid]) act.proposal(pr.id, (x) => { x.programViews[pid] = (x.programViews[pid] || 0) + 1; });
  };
  const sendQ = () => {
    if (!q.trim()) return;
    if (live) act.proposal(pr.id, (x) => { x.questions[ask!.id] = (x.questions[ask!.id] || 0) + 1; });
    setAsk(null); setQ(''); act.toast('Your question was sent to ' + pr.by + '. They usually reply on WhatsApp within a day.');
  };
  const doApply = () => {
    const p = applyP!;
    if (live) act.proposal(pr.id, (x) => { x.applied[p.id] = true; x.answers[p.id] = 'yes'; });
    else setLocal((l) => ({ answers: { ...l.answers, [p.id]: 'yes' }, applied: { ...l.applied, [p.id]: true } }));
    setApplyP(null); act.toast('Application started for ' + p.name + '. ' + by + ' will contact you about documents.');
  };
  const view = (
    <ProposalView
      proposal={{ by: pr.by, title: pr.title || defaultTitle(pr.items), intro: pr.intro || defaultIntro(pr), sections: pr.sections, currency: pr.currency, rec: pr.rec, notes: pr.notes, answers, applied, validUntil: fmtDate(addDays(pr.sentAt || TODAY, pr.expires)) }}
      programs={pr.items.map((i) => PROGRAM[i]).filter(Boolean)} student={STUDENT[pr.studentId] || null} lang={lang} tab={s.pTab} diff={s.pDiff} open={open}
      expired={live && daysFrom(addDays(pr.sentAt, pr.expires)) < 0}
      onLang={setLang} onTab={(t) => act.ui({ pTab: t })} onDiff={(v) => act.ui({ pDiff: v })} onAnswer={answer} onApply={setApplyP} onAsk={setAsk} onView={onView}
    />
  );
  const device = (d: 'desktop' | 'mobile', label: string, icon: string) => (
    <button type="button" aria-pressed={s.device === d} onClick={() => act.ui({ device: d })} aria-label={label} data-tip={label} className={s.device === d ? 'on' : ''}><SaIcon name={icon} size={20} /></button>
  );
  return (
    <div className="sa-screens">
      <div className="sp">
        <div className="pvbar"><div className="in">
          <button type="button" onClick={back} aria-label={id ? 'Back' : 'Back to the proposal builder'}><SaIcon name="outline/arrow-left" size={24} /></button>
          <span className="row g8"><SaIcon name="eye-mini" size={20} color="var(--c-white)" /><span className="hide-xs">{id ? 'Viewing the sent proposal as the student · replies here are saved' : 'You are previewing the proposal as a student'}</span></span>
          <span className="row g4" role="group" aria-label="Device">{device('desktop', 'Desktop', 'outline/monitor')}{device('mobile', 'Mobile', 'outline/mobile')}</span>
        </div></div>
        {mob ? (
          <div className="device">
            <div className="dbar"><span>9:41</span><span className="notch" /><span className="row g4"><i className="sig" /><i className="bat" /></span></div>
            <div className="durl"><SaIcon name="outline/lock" size={12} />{(pr.link || 'proposal.levntura.com').replace('https://', '')}</div>
            <div className="dscreen">{view}</div>
          </div>
        ) : view}
      </div>
      {ask && (
        <SaModal title={ASK[lang]} subtitle={ask.name + ' · ' + SCHOOL[ask.schoolId].short} width={480} onClose={() => setAsk(null)} footer={<><button type="button" className="btn btn-s1" onClick={() => setAsk(null)}>Cancel</button><button type="button" className="btn btn-primary" disabled={!q.trim()} onClick={sendQ}>Send</button></>}>
          <SaTextArea label="Your question" value={q} onChange={setQ} max={500} placeholder="e.g. Can I apply before I get my final IELTS result?" />
        </SaModal>
      )}
      {applyP && (
        <SaModal title={APPLY[lang] + '?'} width={440} onClose={() => setApplyP(null)} footer={<><button type="button" className="btn btn-s1" onClick={() => setApplyP(null)}>Cancel</button><button type="button" className="btn btn-primary" onClick={doApply}>{APPLY[lang]}</button></>}>
          <p className="mtext">{'We’ll let ' + pr.by + ' know you want to apply to ' + applyP.name + ' at ' + SCHOOL[applyP.schoolId].name + '. They will guide you through documents and fees.'}</p>
        </SaModal>
      )}
    </div>
  );
}
