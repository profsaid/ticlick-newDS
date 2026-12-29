// The catalog setup wizard of the Study Abroad app (`ScreenSetup`): countries, schools, agreements, visibility.
import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { AgreementForm, emptyAgreement, validateAgreement, SaModal } from '@/components/study-abroad/AgreementDrawer';
import { CountryCard } from '@/components/study-abroad/CountryCard';
import { SchoolRow } from '@/components/study-abroad/SchoolRow';
import { SaEmptyState } from '@/components/study-abroad/SaEmptyState';
import { SaSelect } from '@/components/study-abroad/SaSelect';
import { VIS_ICON } from '@/components/study-abroad/VisibilityStep';
import { SaFlag } from '@/components/study-abroad/_shared/SaFlag';
import { SaIcon } from '@/components/study-abroad/_shared/SaIcon';
import { SaLogo } from '@/components/study-abroad/_shared/SaLogo';
import { commissionText } from '@/components/study-abroad/_shared/commission';
import { COUNTRIES, SCHOOL, SCHOOLS, VISIBILITY, nf, programsOf } from '@/components/study-abroad/_shared/saData';
import { act, getSaApp, useSaApp, type Agreement, type SetupState } from '../finder/store';
import { Alert, Check, ListSearch, Toggle } from './saUi';

const STEPS = [['Countries', 'Where you send students'], ['Schools', 'Pick the ones you work with'], ['Agreement', 'Contract and commission terms'], ['Visibility', 'Who can see each schools']];
const REGION_ORDER = ['Europe', 'Asia', 'Middle East', 'America'];
const RECENT_COUNTRIES = ['DE', 'UK', 'NL', 'IE'];
const schoolsIn = (code: string) => SCHOOLS.filter((s) => s.country === code);
const toggleIn = (arr: string[], v: string) => { const i = arr.indexOf(v); if (i > -1) arr.splice(i, 1); else arr.push(v); return arr; };
const patch = act.setupPatch;

function Stepper({ step, maxStep, canGo }: { step: number; maxStep: number; canGo: (i: number) => boolean }) {
  return (
    <div className="wstep" role="list">
      {STEPS.map((st, i) => {
        const state = i < step ? 'done' : i === step ? 'cur' : 'next';
        const reach = i <= maxStep && canGo(i) && i !== step;
        return (
          <button type="button" key={i} role="listitem" aria-current={i === step ? 'step' : undefined} className={clsx('wt', state, reach && 'reach')} disabled={!reach} onClick={() => act.setupGo(i)}>
            <span className="in">
              <span className="c">{state === 'done' ? <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg> : i + 1}</span>
              <span className="col" style={{ minWidth: 0 }}><span className="t ell">{st[0]}</span><span className="s ell">{st[1]}</span></span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
const TitleCard = ({ title, sub }: { title: string; sub: string }) => <div className="card col g4"><h2 className="h20">{title}</h2><span className="sub14 cap1st">{sub}</span></div>;
const NextIcon = () => <SaIcon name="outline/arrow-right" size={20} color="var(--c-white)" />;
function Prev({ to }: { to: number | null }) {
  return <button type="button" className="btn btn-ghost" disabled={to == null} onClick={() => act.setupGo(to!)}><SaIcon name="arrow-left-btn" size={20} />Previous</button>;
}
function WizFoot({ prev, children }: { prev: number | null; children: ReactNode }) {
  return <div className="wfoot"><Prev to={prev} /><div className="row g16 wrap je">{children}</div></div>;
}

export function SetupWizard() {
  const s = useSaApp();
  const st = s.setup;
  useEffect(() => { if (!getSaApp().setup) act.setupStart(); }, []);
  if (!st) return null;
  const canGo = (i: number) => i === 0 || (i === 1 && st.countries.length > 0) || (i >= 2 && st.schools.length > 0);
  const step = st.step === 0 ? <StepCountries st={st} /> : st.step === 1 ? <StepSchools st={st} /> : st.step === 2 ? <StepAgreement st={st} /> : <StepVisibility st={st} />;
  return (
    <div className="sa-screens">
      <div className="wiz">
        <div className="wizhead">
          <div className="wtitle">
            <button type="button" onClick={act.setupExit} aria-label="Leave setup"><SaIcon name="arrow-left-mini" size={24} /></button>
            <h1>Set up your schools catalog</h1>
            <span className="wmob">Step {st.step + 1} of 4</span>
          </div>
          <Stepper step={st.step} maxStep={st.maxStep} canGo={canGo} />
        </div>
        {step}
      </div>
    </div>
  );
}

function StepCountries({ st }: { st: SetupState }) {
  const q = (st.cq || '').toLowerCase(); const sel = st.countries; const regs = st.cRegions || [];
  const all = Object.keys(COUNTRIES);
  const match = (c: string) => (!q || COUNTRIES[c].name.toLowerCase().includes(q)) && (!regs.length || regs.includes(COUNTRIES[c].region)) && (!st.cSelOnly || sel.includes(c));
  const toggle = (c: string) => patch((x) => { toggleIn(x.countries, c); if (!x.countries.includes(c)) x.schools = x.schools.filter((id) => SCHOOL[id].country !== c); });
  const sections: [string, string[]][] = [['Recent Search', RECENT_COUNTRIES], ...REGION_ORDER.map((r): [string, string[]] => ['Most chosen in ' + r, all.filter((c) => COUNTRIES[c].region === r)])];
  const nS = sel.reduce((a, c) => a + schoolsIn(c).length, 0);
  const nP = sel.reduce((a, c) => a + schoolsIn(c).reduce((b, x) => b + programsOf(x.id).length, 0), 0);
  return (
    <>
      <div className="wbody">
        <TitleCard title="Which countries do you send students to?" sub="Search or pick from the list. You can change this later in Settings." />
        <div className="split">
          <div className="card col g16 f1">
            <ListSearch value={st.cq} onChange={(v) => patch((x) => { x.cq = v; })} placeholder="Search in countries" count={regs.length + (st.cSelOnly ? 1 : 0)} onReset={() => patch((x) => { x.cRegions = []; x.cSelOnly = false; })}>
              <span className="lbl14">Region</span>
              {REGION_ORDER.map((r) => <Check key={r} checked={regs.includes(r)} onChange={() => patch((x) => { x.cRegions = toggleIn((x.cRegions || []).slice(), r); })} label={r} count={all.filter((c) => COUNTRIES[c].region === r).length} />)}
              <Toggle checked={!!st.cSelOnly} tone="p" onChange={(v) => patch((x) => { x.cSelOnly = v; })} label="Selected only" />
            </ListSearch>
            {sections.map(([t, cs]) => {
              const vis = cs.filter(match);
              return vis.length > 0 && (
                <Fragment key={t}>
                  <span className="sub14">{t}</span>
                  <div className="grid3">{vis.map((c) => <CountryCard key={t + c} code={c} on={sel.includes(c)} onToggle={() => toggle(c)} sub={schoolsIn(c).length + ' Schools'} />)}</div>
                </Fragment>
              );
            })}
            {!all.some(match) && <SaEmptyState compact icon="outline/global" title="No country matches" text="Try another name or clear the filters. Canada and Australia aren't in the master catalog yet." />}
          </div>
          <aside className="card col g16 side-panel">
            <div className="row jsb"><span className="sub14 tnum">{sel.length} Selected</span><button type="button" className="link mutlink" disabled={!sel.length} onClick={() => patch((x) => { x.countries = []; x.schools = []; })}>Clear All</button></div>
            <div className="col g8">
              <div className="statbox tnum"><div><b>{nf.format(nS)}</b><span>Schools</span></div><div><b>{nf.format(nP)}</b><span>Programs</span></div></div>
              <span className="t12 mut">Available to pick from in the next step.</span>
            </div>
            {sel.length ? sel.map((c) => (
              <div key={c} className="cc">
                <SaFlag code={c} />
                <span className="col f1"><span className="nm">{COUNTRIES[c].name}</span><span className="sb">{schoolsIn(c).length} Schools</span></span>
                <button type="button" className="icbtn icbtn-plain rot45" aria-label={'Remove ' + COUNTRIES[c].name} data-tip="Remove" onClick={() => toggle(c)}><SaIcon name="outline/add" size={24} color="var(--c-grey-600)" /></button>
              </div>
            )) : <div className="col g8 nosel"><SaIcon name="outline/global" size={32} color="var(--c-grey-400)" /><span>No countries yet. Pick from the list to see how many schools you can add.</span></div>}
            <Alert>Canada 🇨🇦 and Australia 🇦🇺 aren&apos;t in the master catalog yet. You can still add their institutions manually.</Alert>
          </aside>
        </div>
      </div>
      <WizFoot prev={null}>
        <button type="button" className="btn btn-primary r16" disabled={!sel.length} onClick={() => { patch((x) => { x.activeCountry = x.countries[0]; }); act.setupGo(1); }}>Next<NextIcon /></button>
      </WizFoot>
    </>
  );
}

function StepSchools({ st }: { st: SetupState }) {
  const cur = st.countries.includes(st.activeCountry || '') ? st.activeCountry! : st.countries[0];
  const q = (st.sq || '').toLowerCase();
  const list = schoolsIn(cur).filter((x) => (!q || (x.name + ' ' + x.city + ' ' + x.short).toLowerCase().includes(q)) && (!st.sRec || x.recognised) && (!st.sType || x.type === st.sType) && (!st.sSelOnly || st.schools.includes(x.id)));
  const inC = schoolsIn(cur).map((x) => x.id); const selC = st.schools.filter((id) => inC.includes(id));
  const allOn = list.length > 0 && list.every((x) => st.schools.includes(x.id));
  return (
    <>
      <div className="wbody">
        <TitleCard title="Which schools does your agency work with?" sub="Pick from the list or search by name. You can add more later from the Schools page." />
        <div className="split">
          <aside className="card col g16 side-panel">
            <span className="sub14">{st.countries.length} Selected Countries</span>
            {st.countries.map((c) => {
              const n = st.schools.filter((id) => SCHOOL[id].country === c).length;
              return (
                <button type="button" key={c} className={clsx('cc', c === cur && 'on')} aria-current={c === cur} onClick={() => patch((x) => { x.activeCountry = c; })}>
                  <SaFlag code={c} />
                  <span className="col f1"><span className="nm">{COUNTRIES[c].name}</span><span className="sb">{schoolsIn(c).length} Schools · {n} Selected</span></span>
                  {c === cur && <span className="tri" />}
                </button>
              );
            })}
          </aside>
          <div className="card col g16 f1">
            <ListSearch value={st.sq} onChange={(v) => patch((x) => { x.sq = v; })} placeholder="Search in schools" count={(st.sRec ? 1 : 0) + (st.sType ? 1 : 0) + (st.sSelOnly ? 1 : 0)} onReset={() => patch((x) => { x.sRec = false; x.sType = ''; x.sSelOnly = false; })}>
              <SaSelect label="Institution type" value={st.sType || ''} options={['Public', 'Private']} clearable clearLabel="Any type" onChange={(v: string) => patch((x) => { x.sType = v; })} />
              <Toggle checked={!!st.sRec} tone="p" onChange={(v) => patch((x) => { x.sRec = v; })} label="Recognised in Egypt only" />
              <Toggle checked={!!st.sSelOnly} tone="p" onChange={(v) => patch((x) => { x.sSelOnly = v; })} label="Selected only" />
            </ListSearch>
            <div className="selhead">
              <Check checked={allOn} indeterminate={!allOn && list.some((x) => st.schools.includes(x.id))}
                onChange={(on) => patch((x) => { list.forEach((sc) => { const i = x.schools.indexOf(sc.id); if (on && i < 0) x.schools.push(sc.id); if (!on && i > -1) x.schools.splice(i, 1); }); })}
                label={<b className="pc1000">Select all in {COUNTRIES[cur].name}</b>} />
              <span className="row g8">
                <span className="tnum">({selC.length} of {inC.length} selected in {COUNTRIES[cur].name})</span>
                <button type="button" className="link mutlink" disabled={!selC.length} onClick={() => patch((x) => { x.schools = x.schools.filter((id) => !inC.includes(id)); })}>Clear Selection</button>
              </span>
            </div>
            <div className="col g16">
              {list.length ? list.map((x) => <SchoolRow key={x.id} school={x} programCount={programsOf(x.id).length} checked={st.schools.includes(x.id)} onToggle={() => patch((y) => { toggleIn(y.schools, x.id); })} />)
                : <span className="mut">No schools in {COUNTRIES[cur].name} match your search or filters.</span>}
            </div>
          </div>
        </div>
      </div>
      <WizFoot prev={0}>
        <span className="mut tnum hide-sm">{st.schools.length} schools selected</span>
        <button type="button" className="btn btn-primary r16" disabled={!st.schools.length} onClick={() => { patch((x) => { x.agreementFor = x.schools[0]; }); act.setupGo(2); }}>Next<NextIcon /></button>
      </WizFoot>
    </>
  );
}

function StepAgreement({ st }: { st: SetupState }) {
  const s = useSaApp();
  const id = st.schools.includes(st.agreementFor || '') ? st.agreementFor! : st.schools[0];
  const sch = SCHOOL[id];
  const a: Agreement = st.drafts[id] || s.agreements[id] || emptyAgreement();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [modal, setModal] = useState<'copy' | 'apply' | null>(null);
  const [mq, setMq] = useState('');
  const [copyFrom, setCopyFrom] = useState<string | null>(null);
  const [applyTo, setApplyTo] = useState<string[]>([]);
  useEffect(() => { setErrors({}); }, [id]);
  const set = (p: Partial<Agreement>) => { const na = { ...a, ...p }; patch((x) => { x.drafts[id] = na; }); if (Object.keys(errors).length) setErrors(validateAgreement(na)); };
  const q = (st.aq || '').toLowerCase(); const aC = st.aCountry || ''; const aS = st.aStatus || '';
  const cs = Array.from(new Set(st.schools.map((x) => SCHOOL[x].country)));
  const shown = st.schools.filter((x) => (!q || SCHOOL[x].name.toLowerCase().includes(q)) && (!aC || SCHOOL[x].country === aC) && (!aS || (aS === 'With agreement' ? !!s.agreements[x] : !s.agreements[x])));
  const save = () => {
    const e = validateAgreement(a); setErrors(e);
    if (Object.keys(e).length) {
      act.toast('Fix the highlighted fields to save this agreement.', 'error');
      setTimeout(() => document.querySelector('#scroller .has-err')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 30);
      return;
    }
    act.saveAgreement(id, a); patch((x) => { delete x.drafts[id]; });
    const next = st.schools.find((x) => x !== id && !getSaApp().agreements[x]);
    if (next) {
      patch((x) => { x.agreementFor = next; }); act.toast('Agreement saved for ' + sch.short + '. Next: ' + SCHOOL[next].name + '.');
      const sc = document.getElementById('scroller'); if (sc) sc.scrollTop = 0;
    } else { act.toast('All agreements saved.'); act.setupGo(3); }
  };
  const others = st.schools.filter((x) => x !== id); const withAg = Object.keys(s.agreements).filter((x) => x !== id);
  const mlist = (modal === 'copy' ? withAg : others).filter((x) => !mq || SCHOOL[x].name.toLowerCase().includes(mq.toLowerCase()));
  const confirmCopy = () => {
    const src = s.agreements[copyFrom!];
    set({ ...structuredClone(src), docs: [], updated: null }); setModal(null); act.toast('Copied from ' + SCHOOL[copyFrom!].short + '. Review the fields and save.');
  };
  const apply = () => {
    const e = validateAgreement(a);
    if (Object.keys(e).length) { setErrors(e); setModal(null); act.toast('Complete this agreement before applying it to other schools.', 'error'); return; }
    act.saveAgreement(id, a); applyTo.forEach((x) => act.saveAgreement(x, { ...structuredClone(a), docs: [] }));
    patch((y) => { delete y.drafts[id]; }); setModal(null); act.toast('Agreement applied to ' + (applyTo.length + 1) + ' schools.');
  };
  return (
    <div className="wbody">
      <TitleCard title="Add your Agreement." sub="Add the contract and commission details for each school. Only your team can see this. Students never do." />
      <Alert icon="outline/lock">Agency-only. Never shown to students, parents, proposals, PDFs or the website. Contract expiry creates a reminder.</Alert>
      <div className="split">
        <aside className="card col g16 side-panel w490">
          <ListSearch value={st.aq} onChange={(v) => patch((x) => { x.aq = v; })} placeholder="Search here" count={aS ? 1 : 0} onReset={() => patch((x) => { x.aStatus = ''; })}>
            <SaSelect label="Agreement" value={aS} options={['With agreement', 'No agreement yet']} clearable clearLabel="All schools" onChange={(v: string) => patch((x) => { x.aStatus = v; })} />
          </ListSearch>
          <span className="sub14">{st.schools.length} Schools Selected · {st.schools.filter((x) => s.agreements[x]).length} with agreement</span>
          <div className="cpills" role="group" aria-label="Country">
            {['', ...cs].map((c) => (
              <button type="button" key={c || 'all'} aria-pressed={aC === c} className={clsx('pill pill-sm', aC === c && 'on')} onClick={() => patch((x) => { x.aCountry = c; })}>
                {c ? <>{COUNTRIES[c].name}<SaFlag code={c} size={14} /></> : 'All'}
              </button>
            ))}
          </div>
          {shown.map((x) => {
            const has = !!s.agreements[x]; const dr = !!st.drafts[x];
            return (
              <button type="button" key={x} className={clsx('cc', x === id && 'on')} aria-current={x === id} onClick={() => patch((y) => { y.agreementFor = x; })}>
                <span className="lgbox"><SaLogo school={SCHOOL[x]} size={30} /></span>
                <span className="col f1"><span className="nm ell">{SCHOOL[x].name}</span><span className={clsx('sb', has && 'txt-ok')}>{has ? '✓ Agreement set' : dr ? 'Unsaved changes' : 'No agreement yet'}</span></span>
                {x === id && <span className="tri" />}
              </button>
            );
          })}
          {!shown.length && <span className="mut">No schools match your search or filters.</span>}
        </aside>
        <div className="col g16 f1">
          <div className="row jsb g12 wrap">
            <span className="t16 b5">Quick Actions:</span>
            <div className="row g12 wrap">
              <button type="button" className="btn btn-s2" disabled={!withAg.length} onClick={() => { setMq(''); setCopyFrom(withAg[0]); setModal('copy'); }}><SaIcon name="linear/copy" size={20} color="var(--c-primary-1000)" />Copy from another school</button>
              <button type="button" className="btn btn-s2" disabled={!others.length} onClick={() => { setMq(''); setApplyTo([]); setModal('apply'); }}>Apply to more schools<SaIcon name="bold/blend-2" size={20} color="var(--c-primary-1000)" /></button>
            </div>
          </div>
          <AgreementForm key={id} school={sch} agreement={a} errors={errors} set={set} aggregators={s.aggregators} onAddAggregator={act.addAggregator} />
        </div>
      </div>
      <div className="wfoot outside">
        <Prev to={1} />
        <div className="row g16 wrap je">
          <button type="button" className="btn btn-tint r16" onClick={() => act.setupGo(3)}>Skip this step</button>
          <button type="button" className="btn btn-primary r16" onClick={save}>Save &amp; Next<NextIcon /></button>
        </div>
      </div>
      {modal && (
        <SaModal title={modal === 'copy' ? 'Copy From Another School' : 'Apply To More Schools'} subtitle={modal === 'copy' ? 'Duplicate the data from a different school and then make your edits.' : 'Apply this agreement to multiple schools at once.'} onClose={() => setModal(null)}
          footer={<><button type="button" className="btn btn-s1" onClick={() => setModal(null)}>Cancel</button>{modal === 'copy'
            ? <button type="button" className="btn btn-primary" disabled={!copyFrom} onClick={confirmCopy}>Confirm</button>
            : <button type="button" className="btn btn-primary" disabled={!applyTo.length} onClick={apply}>Apply{applyTo.length ? ' to ' + applyTo.length : ''}</button>}</>}>
          <div className="sgrp w100"><label className="si"><SaIcon name="Search" size={16} color="var(--c-grey-800)" /><input value={mq} onChange={(e) => setMq(e.target.value)} placeholder="Search in schools" aria-label="Search in schools" /></label></div>
          {modal === 'apply' && others.length > 0 && <Check checked={applyTo.length === others.length} indeterminate={applyTo.length > 0 && applyTo.length < others.length} onChange={(on) => setApplyTo(on ? others.slice() : [])} label="Select all" />}
          {mlist.map((x) => {
            const on = modal === 'copy' ? copyFrom === x : applyTo.includes(x);
            return (
              <button type="button" key={x} className={clsx('cc', on && 'on')} role={modal === 'copy' ? 'radio' : 'checkbox'} aria-checked={on} onClick={() => (modal === 'copy' ? setCopyFrom(x) : setApplyTo(toggleIn(applyTo.slice(), x)))}>
                <span className="lgbox"><SaLogo school={SCHOOL[x]} size={30} /></span>
                <span className="col f1"><span className="nm ell">{SCHOOL[x].name}</span><span className="meta">{modal === 'copy' ? s.agreements[x].type + ' · ' + commissionText(s.agreements[x], COUNTRIES[SCHOOL[x].country].currency) : s.agreements[x] ? 'Has an agreement — will be replaced' : 'No agreement yet'}</span></span>
                <span style={{ color: on ? 'var(--c-primary-1000)' : 'var(--c-primary-200)' }}><SaIcon name={modal === 'copy' ? (on ? 'radio-on' : 'radio') : on ? 'checkbox-on' : 'checkbox'} size={16} /></span>
              </button>
            );
          })}
          {!mlist.length && <span className="mut">{modal === 'copy' ? 'No other school has an agreement yet.' : 'No schools match your search.'}</span>}
        </SaModal>
      )}
    </div>
  );
}

function StepVisibility({ st }: { st: SetupState }) {
  const s = useSaApp();
  const countries = st.countries.filter((c) => st.schools.some((id) => SCHOOL[id].country === c));
  const cur = countries.includes(st.visCountry || '') ? st.visCountry! : countries[0];
  const vis = (id: string) => st.visibility[id] || 'CRM Only';
  const vq = (st.vq || '').toLowerCase(); const vf = st.vVis || [];
  const ids = st.schools.filter((id) => (vq ? true : SCHOOL[id].country === cur) && (!vq || SCHOOL[id].name.toLowerCase().includes(vq)) && (!vf.length || vf.includes(vis(id))));
  const chk = (st.visSel || []).filter((id) => ids.includes(id));
  const target = chk.length ? chk : ids; const vals = new Set(target.map(vis)); const headVal = vals.size > 1 ? 'Mixed' : [...vals][0];
  const opts = VISIBILITY.map((v) => ({ value: v, label: v, icon: VIS_ICON[v] }));
  return (
    <>
      <div className="wbody">
        <TitleCard title="Who can see each school ?" sub="Choose where each school appears. You can change this anytime from the Schools page." />
        <div className="vislegend">
          {VISIBILITY.map((v) => <span key={v} className="row g6"><SaIcon name={VIS_ICON[v]} size={18} /><b>{v}</b><span className="mut">{v === 'CRM Only' ? 'Counsellors only' : v === '+ Student App' ? 'Also in the student app' : 'Also on your public website'}</span></span>)}
        </div>
        <div className="split">
          <aside className="card col g16 side-panel">
            <span className="sub14">{countries.length} Selected Countries</span>
            {countries.map((c) => (
              <button type="button" key={c} className={clsx('cc', c === cur && 'on')} onClick={() => patch((x) => { x.visCountry = c; x.visSel = []; })}>
                <SaFlag code={c} />
                <span className="col f1"><span className="nm">{COUNTRIES[c].name}</span><span className="sb">{st.schools.filter((id) => SCHOOL[id].country === c).length} Selected Schools</span></span>
                {c === cur && <span className="tri" />}
              </button>
            ))}
          </aside>
          <div className="card col g16 f1">
            <ListSearch value={st.vq} onChange={(v) => patch((x) => { x.vq = v; })} placeholder="Search here" count={vf.length} onReset={() => patch((x) => { x.vVis = []; })}>
              <span className="lbl14">Visible in</span>
              {VISIBILITY.map((v) => <Check key={v} checked={vf.includes(v)} onChange={() => patch((x) => { x.vVis = toggleIn((x.vVis || []).slice(), v); })} label={v} count={st.schools.filter((id) => vis(id) === v).length} />)}
            </ListSearch>
            {vq && <span className="mut t14">Showing matches in all selected countries.</span>}
            <div className="row g8 wrap vishead">
              <Check checked={chk.length === ids.length && ids.length > 0} indeterminate={chk.length > 0 && chk.length < ids.length} onChange={(on) => patch((x) => { x.visSel = on ? ids.slice() : []; })}
                label={<span className="t14 b5">{chk.length ? chk.length + ' Selected' : 'Select and manage visibility'}</span>} />
              <span className="f1" />
              <span className="row g8">
                <span className="mut">{chk.length ? 'Set for all selected' : 'Visible in (all)'}</span>
                <SaSelect variant="chip" value={headVal ?? ''} display={headVal} icon={VIS_ICON[headVal]} options={opts} align="right" menuWidth={200} onChange={(v: string) => patch((x) => { target.forEach((id) => { x.visibility[id] = v; }); })} />
                <span data-tip="Applies to every school selected in this list." className="mut"><SaIcon name="outline/info-circle" size={16} /></span>
              </span>
            </div>
            <div className="col g16">
              {!ids.length && <span className="mut">No schools match your search or filters.</span>}
              {ids.map((id) => (
                <SchoolRow key={id} school={SCHOOL[id]} programCount={programsOf(id).length} checked={chk.includes(id)} onToggle={() => patch((x) => { x.visSel = toggleIn((x.visSel || []).slice(), id); })}
                  right={<SaSelect variant="chip" value={vis(id)} icon={VIS_ICON[vis(id)]} options={opts} align="right" menuWidth={200} onChange={(v: string) => patch((x) => { x.visibility[id] = v; })} />} />
              ))}
            </div>
          </div>
        </div>
      </div>
      <WizFoot prev={2}>
        <span className="mut tnum hide-sm">{st.schools.length} schools · {Object.keys(s.agreements).filter((x) => st.schools.includes(x)).length} agreements</span>
        <button type="button" className="btn btn-primary r16 minw136" onClick={act.publishSetup}>Publish</button>
      </WizFoot>
    </>
  );
}
