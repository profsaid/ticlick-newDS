import { Fragment, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { Button } from '@/components/atoms/Button';
import { Banner } from '@/components/molecules/Banner';
import { EmptyState } from '@/components/molecules/EmptyState';
import { AgencyCard } from '@/components/study-abroad/AgencyCard';
import { AgreementDrawer, SaModal, SaTextArea, agreementDoc } from '@/components/study-abroad/AgreementDrawer';
import { CompareTray } from '@/components/study-abroad/CompareTray';
import { FreshnessTag } from '@/components/study-abroad/FreshnessTag';
import { KeyFact } from '@/components/study-abroad/KeyFact';
import { MapCard } from '@/components/study-abroad/MapCard';
import { ProgramCard } from '@/components/study-abroad/ProgramCard';
import { REPORT_FIELDS } from '@/components/study-abroad/ReportDialog';
import { SaSelect } from '@/components/study-abroad/SaSelect';
import { SchoolAgreement } from '@/components/study-abroad/SchoolAgreement';
import { SchoolHero } from '@/components/study-abroad/SchoolHero';
import { StatBars } from '@/components/study-abroad/StatBars';
import { SaIcon } from '@/components/study-abroad/_shared/SaIcon';
import { COUNTRIES, PROGRAM, SCHOOL, TODAY, fmtDate, money, nf, plural, programsOf, schoolStats } from '@/components/study-abroad/_shared/saData';
import { effectiveStudent } from '../finder/logic';
import { act, addSchools, useSaApp } from '../finder/store';
import { VIS_LABEL } from '../finder/catalog';
import './SchoolPage.css';

const TABS = [['overview', 'Overview', 'buildings'], ['programs', 'Programs', 'teacher'], ['agreement', 'Agreement', 'lock']] as const;

/** "Report incorrect info" (`ReportModal`). */
function Report({ subject, onClose }: { subject: string; onClose: () => void }) {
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
    <SaModal title="Report incorrect info" subtitle={subject} width={520} onClose={onClose} footer={<><Button variant="white" className="btn-s1" onClick={onClose}>Cancel</Button><Button onClick={submit}>Send report</Button></>}>
      <SaSelect label="What is incorrect?" required value={f} options={REPORT_FIELDS} error={err.f} onChange={(v: string) => setF(v)} />
      <SaTextArea label="Details" value={t} onChange={setT} max={600} placeholder="e.g. The 2027 tuition on the school website is € 6,500 per semester, not € 6,000." error={err.t} />
    </SaModal>
  );
}

/** A school of the catalog: Overview, Programs and the agency-only Agreement (`ScreenSchool`). */
export function SchoolPage({ id }: { id: string }) {
  const s = useSaApp();
  const [report, setReport] = useState(false);
  const [editing, setEditing] = useState(false);
  const [pq, setPq] = useState('');
  const [lvl, setLvl] = useState('All');
  const file = useRef<HTMLInputElement>(null);
  const sch = SCHOOL[id];
  if (!sch) return <div className="sa-root page"><EmptyState title="School not found" actions={<Button onClick={act.closeSchool}>Back to Schools</Button>} /></div>;
  const tab = s.schoolTab;
  const campus = sch.campuses.includes(s.campus) ? s.campus : 'All';
  const progs = programsOf(sch.id);
  const stats = schoolStats(sch.id);
  const country = COUNTRIES[sch.country];
  const cur = country.currency;
  const inCat = !!s.catalog[sch.id];
  const agreement = s.agreements[sch.id];
  const lead = effectiveStudent(s.finder);
  const range = (r: number[]) => (r[1] ? money(r[0], cur) + (r[1] > r[0] ? ' – ' + nf.format(r[1]) : '') + ' / year' : 'No tuition');
  const crumbs = [[inCat ? 'System Setup' : 'Schools'], [inCat ? 'Catalog Setup' : 'Program Finder']];
  const back = () => { act.closeSchool(); if (!inCat) location.hash = 'sa/finder'; };
  const pills = (
    <div className="pills" role="group" aria-label="Campus">
      <span className="spill plain">Campus:</span>
      {['All', ...sch.campuses].map((c) => <button type="button" key={c} aria-pressed={campus === c} className={clsx('spill', campus === c && 'on')} onClick={() => act.ui({ campus: c })}>{c}</button>)}
    </div>
  );

  let body;
  if (tab === 'programs') {
    const levels = ['All', ...new Set(progs.map((p) => p.level))];
    const list = progs.filter((p) => (lvl === 'All' || p.level === lvl) && (campus === 'All' || p.campus === campus) && (!pq || p.name.toLowerCase().includes(pq.toLowerCase())));
    const tray = s.added.length ? { kind: 'proposal' as const, ids: s.added, key: 'added' as const } : s.compare.length ? { kind: 'compare' as const, ids: s.compare, key: 'compare' as const } : null;
    const first = tray && PROGRAM[tray.ids[0]];
    body = (
      <Fragment>
        <div className="row g12 wrap jsb">
          <div className="sgrp"><label className="si"><SaIcon name="Search" size={16} color="var(--c-grey-800)" /><input value={pq} onChange={(e) => setPq(e.target.value)} placeholder={'Search ' + plural(progs.length, 'program')} aria-label="Search programs" /></label></div>
          <div className="pills" role="tablist" aria-label="Level">{levels.map((x) => <button type="button" key={x} role="tab" aria-selected={x === lvl} className={clsx('spill', x === lvl && 'on')} onClick={() => setLvl(x)}>{x}</button>)}</div>
        </div>
        {pills}
        <div className="col g16">
          {list.length ? list.map((p) => (
            <ProgramCard key={p.id} program={p} school={sch} student={lead} variant="finder" showRec
              saved={s.saved.includes(p.id)} compared={s.compare.includes(p.id)} added={s.added.includes(p.id)}
              inCatalog={inCat} aggregator={agreement?.type === 'Aggregator' ? agreement.aggregator || undefined : undefined}
              onSave={() => act.save(p.id)} onCompare={() => act.compare(p.id)} onAdd={() => act.add(p.id)} />
          )) : <EmptyState icon="v:teacher" title="No programs match" description="Try another campus or level." />}
        </div>
        {tray && first && (
          <CompareTray kind={tray.kind} count={tray.ids.length} first={{ name: first.name, school: SCHOOL[first.schoolId] }} leadName={lead?.name}
            onRemoveFirst={() => (tray.key === 'added' ? act.add(first.id) : act.compare(first.id))} onClear={() => act.clearTray(tray.key)}
            onCompare={() => { location.hash = 'compare'; }} onBuild={() => { location.hash = 'builder'; }} />
        )}
      </Fragment>
    );
  } else if (tab === 'agreement') {
    body = (
      <Fragment>
        <SchoolAgreement agreement={agreement} school={sch} onEdit={() => setEditing(true)} onUpload={() => file.current?.click()}
          onDeleteDocument={(i) => { if (!agreement) return; const doc = agreement.docs[i]; act.saveAgreement(id, { ...agreement, docs: agreement.docs.filter((_, j) => j !== i) }); act.toast(doc.name + ' deleted.', 'info'); }} />
        <input ref={file} type="file" className="sr" tabIndex={-1} aria-label="Upload File" onChange={(e) => { const f = e.target.files?.[0]; if (f && agreement) { act.saveAgreement(id, { ...agreement, docs: [...agreement.docs, agreementDoc(f)] }); act.toast(f.name + ' uploaded.'); } e.target.value = ''; }} />
      </Fragment>
    );
  } else {
    const fee = (r: number[]) => (r[1] ? 'From ' + money(r[0], cur) + ' / year · non-EU' : 'No tuition · semester fee only');
    const about = sch.about || [
      `${sch.name} is a ${sch.type.toLowerCase()} university in ${sch.city}, ${country.name}, founded in ${sch.founded}.`,
      `Teaching languages: ${sch.languages}. Academic year: ${sch.year}.`,
      `International students pay ${range(sch.tuition.ug)} for bachelor's and ${range(sch.tuition.pg)} for master's programs.`,
    ];
    body = (
      <Fragment>
        {pills}
        <div className="twocol">
          <section className="card2 col g12">
            <h3 className="h18i g800">About {sch.name}</h3>
            <div className="col g8 about">{about.map((t, i) => <p key={i}>{t}</p>)}</div>
            <MapCard school={sch} campus={campus} />
          </section>
          <div className="col g16">
            <section className="card2 facts">
              <h3 className="h18">Key Facts</h3>
              <KeyFact icon="linear/buildings" label="Founded" value={sch.founded} />
              <KeyFact icon="linear/map" label="Campuses" value={sch.campuses.join(', ')} />
              <KeyFact icon="linear/language-square" label="Teaching languages" value={sch.languages} />
              <KeyFact icon="linear/calendar" label="Academic year" value={sch.year} />
              <hr className="divider" />
              <KeyFact icon="linear/moneys" label="AVG Tuition Undergraduate Fee" value={fee(sch.tuition.ug)} />
              <KeyFact icon="linear/moneys" label="AVG Tuition Postgraduate Fee" value={fee(sch.tuition.pg)} />
              <KeyFact icon="outline/house" label="Living Expenses" value={'About ' + money(country.living, cur) + ' / year'} />
            </section>
            <StatBars title="Top Disciplines" items={stats.fields} />
            <StatBars title="Program Levels" items={stats.levels} />
            <AgencyCard agreement={agreement} school={sch} visibility={s.catalog[sch.id] ? VIS_LABEL[s.catalog[sch.id].visibility] : undefined} onAddAgreement={() => act.ui({ schoolTab: 'agreement' })} />
          </div>
        </div>
      </Fragment>
    );
  }

  return (
    <div className="sa-root sa-school">
      <div className="page soft p0">
        <div className="px24">
          <div className="tbar">
            <nav className="crumb" aria-label="Breadcrumb">
              {crumbs.map(([label]) => <Fragment key={label}><a href="#sa/catalog" onClick={(e) => { e.preventDefault(); back(); }}>{label}</a><SaIcon name="linear/arrow-right" size={20} color="var(--c-grey-600)" /></Fragment>)}
              <b aria-current="page">{sch.name}</b>
            </nav>
          </div>
        </div>
        <div className="band">
          <SchoolHero school={sch} onReport={() => setReport(true)}>
            {!inCat && (
              <Banner tone="hint" className="mt12">
                This school isn&apos;t in your agency catalog, so its programs don&apos;t appear in Program Finder. <button type="button" className="link" onClick={() => { addSchools([sch.id], 'Linked'); act.toast(sch.name + ' added to your catalog.'); }}>Add to catalog</button>
              </Banner>
            )}
          </SchoolHero>
        </div>
        <div className="ptabs" role="tablist" aria-label="School sections">
          {TABS.map(([t, label, icon]) => (
            <button type="button" key={t} role="tab" aria-selected={tab === t} className={clsx('ptab', tab === t && 'on')} onClick={() => act.ui({ schoolTab: t })}>
              <SaIcon name={(tab === t ? 'bold/' : 'linear/') + icon} size={20} />{label}{t === 'programs' && <span className="pcount">{progs.length}</span>}
            </button>
          ))}
        </div>
        <div className="band col g16">
          <div className="col">
            <h2 className="h18 g800">{TABS.find((t) => t[0] === tab)?.[1]}</h2>
            {tab === 'agreement' ? <span className="mut">{agreement ? 'Last update ' + fmtDate(agreement.updated || TODAY) : 'Not set up'}</span> : (
              <div className="fbar">
                <span className="row g8 wrap"><FreshnessTag date={sch.verified} label={'Last verified ' + fmtDate(sch.verified)} /><span>·</span><span>Verified by Ticlick data team</span></span>
                <button type="button" className="row g6 mutbtn" onClick={() => setReport(true)}><SaIcon name="outline/danger" size={16} />Report incorrect info</button>
              </div>
            )}
          </div>
          {body}
        </div>
      </div>
      {report && <Report subject={sch.name} onClose={() => setReport(false)} />}
      {editing && (
        <AgreementDrawer school={sch} agreement={agreement} aggregators={s.aggregators} onAddAggregator={act.addAggregator} onClose={() => setEditing(false)}
          onInvalid={() => act.toast('Fix the highlighted fields.', 'info')}
          onSave={(a) => { act.saveAgreement(id, a); setEditing(false); act.toast('Agreement saved for ' + sch.short + '.'); }} />
      )}
    </div>
  );
}
