// `ScreenBuilder`: the programs of a proposal, its message, sections, currency and expiry, then send.
import { useState } from 'react';
import { clsx } from 'clsx';
import { SaModal, SaTextArea } from '@/components/study-abroad/AgreementDrawer';
import { ProgramCard } from '@/components/study-abroad/ProgramCard';
import { SaEmptyState } from '@/components/study-abroad/SaEmptyState';
import { SaSelect } from '@/components/study-abroad/SaSelect';
import { SaIcon } from '@/components/study-abroad/_shared/SaIcon';
import { PROGRAM, RATE_DATE, SCHOOL, STUDENT, STUDENTS, TODAY, addDays, fmtDate, plural } from '@/components/study-abroad/_shared/saData';
import { act, defaultIntro, defaultTitle, getSaApp, useSaApp, type Draft, type Proposal } from '../finder/store';
import { Alert, Check, Crumbs, TextField, copyText } from './saUi';

const SECTIONS = ['Fees and total cost', 'Entry & English requirements', 'Campus life & housing', 'Show Recognition'];
const CURRENCIES = ['Institution currency', 'EGP', 'EUR', 'USD', 'GBP'];
const EXPIRY = [7, 14, 30, 60];
const D = (fn: (x: Draft) => void) => act.draft(fn);
const firstName = (name: string) => name.split(' ')[0];

export function ProposalBuilder() {
  const s = useSaApp();
  const dr = s.draft;
  const [sent, setSent] = useState<Proposal | null>(null);
  const [errs, setErrs] = useState<{ title?: string }>({});
  const [conf, setConf] = useState(false);
  const ps = dr.items.map((id) => PROGRAM[id]).filter(Boolean);
  const st = STUDENT[dr.studentId] || null;
  const move = (i: number, dir: -1 | 1) => { D((x) => { const j = i + dir; const t = x.items[i]; x.items[i] = x.items[j]; x.items[j] = t; }); act.syncAdded(); };
  const remove = (id: string) => { D((x) => { x.items = x.items.filter((y) => y !== id); if (x.rec === id) x.rec = x.items[0] || null; delete x.notes[id]; }); act.syncAdded(); act.toast('Program removed from the proposal.', 'info'); };
  const send = () => {
    if (!ps.length) { act.toast('Add at least one program.', 'error'); return; }
    if (!dr.title.trim()) { setErrs({ title: 'Add a title for this proposal.' }); return; }
    if (dr.title.length > 90) { setErrs({ title: 'Keep the title under 90 characters.' }); return; }
    setConf(true);
  };
  const via = (sid: string) => (STUDENT[sid] ? STUDENT[sid].name + '’s profile, with a link' : 'Link only — you share it yourself');
  const doSend = () => { setConf(false); setSent(act.sendDraft()); };
  const validUntil = fmtDate(addDays(TODAY, dr.expires));
  const isParticipant = (id: string) => getSaApp().participants.some((x) => x.id === id);
  const toStudent = (p: Proposal) => isParticipant(p.studentId);
  const closeSent = () => { const p = sent!; setSent(null); act.go(toStudent(p) ? 'participant-' + p.studentId : 'finder'); };
  return (
    <div className="sa-screens">
      <div className="page soft">
        <Crumbs items={[{ label: 'Schools', to: 'finder' }, { label: 'Program Finder', to: 'finder' }, { label: 'New Proposal' }]} />
        <div className="split">
          <div className="col g16 f1 minw0">
            <section className="card col g16">
              <h2 className="h20">Info</h2>
              <SaSelect label="To (optional)" value={dr.studentId} options={STUDENTS.map((x) => ({ value: x.id, label: x.name, hint: x.kind === 'lead' ? 'Lead' : 'Participant' }))} placeholder="Select Student" searchable clearable clearLabel="Send as a general proposal"
                help={st ? 'Eligibility on each program is checked against ' + firstName(st.name) + "'s profile." : 'Leave empty to share one link with any student.'} onChange={(v: string) => D((x) => { x.studentId = v; })} />
              <TextField label="Proposal Title" required value={dr.title} onChange={(v) => { D((x) => { x.title = v; }); if (errs.title) setErrs({}); }} placeholder={'e.g. ' + defaultTitle(dr.items)} error={errs.title} maxLength={120} />
              <SaTextArea label="Intro Message" value={dr.intro} onChange={(v) => D((x) => { x.intro = v; })} placeholder={defaultIntro(dr)} />
            </section>
            <section className="card col g16">
              <div className="row jsb">
                <h2 className="h20">Programs · {ps.length}</h2>
                <button type="button" className="btn btn-text" onClick={() => { act.syncAdded(); act.go('finder'); }}><SaIcon name="plus-thin" size={20} color="var(--c-primary-1000)" />Add more</button>
              </div>
              {ps.length ? ps.map((p, i) => {
                const rec = dr.rec === p.id;
                return (
                  <div key={p.id} className="bitem">
                    <div className="row jsb bhead">
                      <div className="col bmove">
                        <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><SaIcon name="outline/arrow-up" size={16} color="var(--c-primary-1000)" /></button>
                        <span className="tnum">{i + 1}</span>
                        <button type="button" aria-label="Move down" disabled={i === ps.length - 1} onClick={() => move(i, 1)}><SaIcon name="outline/arrow-up" size={16} color="var(--c-primary-1000)" style={{ transform: 'rotate(180deg)' }} /></button>
                      </div>
                      <div className="row g10">
                        <button type="button" className={clsx('recbtn', rec && 'on')} aria-pressed={rec} onClick={() => D((x) => { x.rec = rec ? null : p.id; })}><SaIcon name={rec ? 'bold/star' : 'outline/star'} size={20} />{rec ? 'Recommended' : 'Recommend'}</button>
                        <button type="button" className="icbtn icbtn-sq" aria-label={'Remove ' + p.name} data-tip="Remove" onClick={() => remove(p.id)}><SaIcon name="outline/trash" size={20} /></button>
                      </div>
                    </div>
                    <ProgramCard program={p} school={SCHOOL[p.schoolId]} student={st} variant="builder" showRec={dr.sections.includes('Show Recognition')} inCatalog={!!s.catalog[p.schoolId]} note={dr.notes[p.id] || ''} onNote={(v) => D((x) => { x.notes[p.id] = v; })} />
                  </div>
                );
              }) : (
                <SaEmptyState compact icon="bold/document-text" title="No programs yet" text="Add programs from Program Finder to build this proposal.">
                  <button type="button" className="btn btn-primary md" onClick={() => act.go('finder')}>Open Program Finder</button>
                </SaEmptyState>
              )}
            </section>
          </div>
          <aside className="col g16 side-panel w490 sticky">
            <section className="card2 col g12">
              <h2 className="h18 b6">Include sections</h2>
              {SECTIONS.map((x) => <Check key={x} checked={dr.sections.includes(x)} onChange={() => D((y) => { y.sections = y.sections.includes(x) ? y.sections.filter((z) => z !== x) : [...y.sections, x]; })} label={x} />)}
              <Alert icon="outline/lock">Private fields (commission, contracts, internal notes) are never included.</Alert>
            </section>
            <section className="card2 col g12">
              <h2 className="h18 b6">Currency &amp; expiry</h2>
              <SaSelect label="Currency" value={dr.currency} options={CURRENCIES} help={dr.currency === 'Institution currency' ? 'Fees in each school’s currency, with EGP in brackets.' : 'Fees converted at the ' + RATE_DATE + ' rate.'} onChange={(v: string) => D((x) => { x.currency = v; })} />
              <SaSelect label="Link expires after" value={String(dr.expires)} options={EXPIRY.map((n) => ({ value: String(n), label: n + ' days' + (n === 30 ? ' (default)' : '') }))} help={'Valid until ' + validUntil + '.'} onChange={(v: string) => D((x) => { x.expires = Number(v); })} />
            </section>
          </aside>
        </div>
      </div>
      <div className="wfoot">
        <button type="button" className="btn btn-ghost" onClick={() => { act.syncAdded(); act.go('finder'); }}><SaIcon name="outline/arrow-left" size={20} />Back</button>
        <div className="row g16 wrap je">
          <button type="button" className="btn btn-tint" disabled={!ps.length} onClick={() => { act.ui({ pTab: 'programs' }); act.go('preview'); }}><SaIcon name="eye-mini" size={20} color="var(--c-primary-1000)" />Preview</button>
          <button type="button" className="btn btn-primary" disabled={!ps.length} onClick={send}>Send Proposal<SaIcon name="outline/send-2" size={20} color="var(--c-white)" /></button>
        </div>
      </div>
      {conf && (
        <SaModal title="Send this proposal?" width={480} onClose={() => setConf(false)} footer={<><button type="button" className="btn btn-s1" onClick={() => setConf(false)}>Cancel</button><button type="button" className="btn btn-primary" onClick={doSend}>Send Proposal</button></>}>
          <div className="col g8">
            {[['To', st ? st.name + ' · ' + (st.kind === 'lead' ? 'Lead' : 'Participant') : 'No student picked'], ['Sent through', via(dr.studentId)], ['Programs', String(ps.length)], ['Valid until', validUntil]].map(([l, v]) => <div key={l} className="row jsb g16"><span className="sub14">{l}</span><span className="b5 tar">{v}</span></div>)}
          </div>
        </SaModal>
      )}
      {sent && (
        <SaModal title="Proposal sent" width={520} onClose={closeSent}
          subtitle={STUDENT[sent.studentId] ? 'Sent through ' + via(sent.studentId) + '. You’ll see their replies on their profile.' : 'Anyone with the link can open it until ' + fmtDate(addDays(TODAY, sent.expires)) + '.'}
          footer={<>
            <button type="button" className="btn btn-s1" onClick={() => { const p = sent; setSent(null); act.ui({ pTab: 'programs' }); act.go('proposal-' + p.id); }}>View as student</button>
            {toStudent(sent)
              ? <button type="button" className="btn btn-primary" onClick={() => { const p = sent; setSent(null); act.go('participant-' + p.studentId); }}>Open {firstName(STUDENT[sent.studentId].name)}’s profile</button>
              : <button type="button" className="btn btn-primary" onClick={() => { setSent(null); act.go('finder'); }}>Done</button>}
          </>}>
          <div className="linkbox"><SaIcon name="outline/link" size={24} /><span className="f1 ell">{sent.link}</span><button type="button" className="icbtn icbtn-plain" aria-label="Copy link" data-tip="Copy link" onClick={() => copyText(sent.link, 'Proposal link copied.')}><SaIcon name="outline/copy" size={24} /></button></div>
          <span className="mut">{plural(sent.items.length, 'program')} · {sent.title}</span>
        </SaModal>
      )}
    </div>
  );
}
