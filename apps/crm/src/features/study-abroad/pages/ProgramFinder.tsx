// Page `ProgramFinder` — `#sa/finder`. One component per state; ../routes.ts says which one each route renders.
import { useParams } from 'react-router-dom';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/atoms/Button';
import { Drawer } from '@/components/molecules/Drawer';
import { ProgramSearchBar } from '@/components/study-abroad/ProgramSearchBar';
import { LeadBar } from '@/components/study-abroad/LeadBar';
import { FinderFilterPanel, type FinderFilterValues } from '@/components/study-abroad/FinderFilterPanel';
import { ResultsHeader } from '@/components/study-abroad/ResultsHeader';
import { ActiveFilters } from '@/components/study-abroad/ActiveFilters';
import { ProgramCard } from '@/components/study-abroad/ProgramCard';
import { CompareTray } from '@/components/study-abroad/CompareTray';
import { TiaPanel } from '@/components/study-abroad/TiaPanel';
import { TiaSearching } from '@/components/study-abroad/TiaSearching';
import { SaSelect } from '@/components/study-abroad/SaSelect';
import { SaEmptyState } from '@/components/study-abroad/SaEmptyState';
import { SaFlag } from '@/components/study-abroad/_shared/SaFlag';
import { SaIcon } from '@/components/study-abroad/_shared/SaIcon';
import {
  COUNTRIES, ENG_BUCKETS, MORE_FILTERS, PROGRAM, SCHOOL, STUDENTS, daysFrom, egpShort, eligibility, plural, upcoming,
} from '@/components/study-abroad/_shared/saData';
import { SaGate, type SaPreset } from '../finder/SaGate';
import { act, catalogPrograms, useSaApp } from '../finder/store';
import { LEVELS, SORTS, TYPES, activeFilters, effectiveStudent, intakeOptions, moreTest, noMatchHint, programMatches, sortPrograms } from '../finder/logic';
import { useTia } from '../finder/useTia';
import { useMedia } from '../finder/useMedia';

const studentOptions = () => STUDENTS.map((x) => ({ value: x.id, label: x.name, hint: 'GPA ' + x.gpa.toFixed(1) + ' · IELTS ' + x.ielts.toFixed(1) }));

function Finder() {
  const s = useSaApp();
  const f = s.finder;
  const lead = effectiveStudent(f);
  const mobile = useMedia('(max-width:860px)');
  const [q, setQ] = useState(f.q);
  const [shown, setShown] = useState(10);
  const [fd, setFd] = useState(false);
  useEffect(() => setQ(f.q), [f.q]);
  /* the status bar's Ask Tia button opens this page's own Tia (sent by the tia feature) */
  useEffect(() => { const on = () => act.tia(true); window.addEventListener('finder-tia', on); return () => window.removeEventListener('finder-tia', on); }, []);
  const key = JSON.stringify(f);
  useEffect(() => setShown(10), [key]);

  const pool = useMemo(() => (f.nonPartner ? Object.values(PROGRAM) : catalogPrograms(s)), [f.nonPartner, s.catalog]); // eslint-disable-line react-hooks/exhaustive-deps
  const list = useMemo(() => sortPrograms(pool.filter((p) => programMatches(p, f)), f.sort, lead), [pool, key]); // eslint-disable-line react-hooks/exhaustive-deps
  const nSchools = new Set(list.map((p) => p.schoolId)).size;
  const els = lead ? list.map((p) => eligibility(p, lead).k) : [];
  const actv = activeFilters(f, (patch) => act.finder(patch));

  const tia = useTia(() => document.getElementById('scroller')?.scrollTo({ top: 0, behavior: 'smooth' }));

  // Option lists of the filter panel come from the pool that is being searched.
  const lists = useMemo(() => ({
    cities: Array.from(new Set(pool.map((p) => SCHOOL[p.schoolId].city))).sort(),
    subjects: Array.from(new Set(pool.map((p) => p.field))).sort().map((x) => ({ value: x, label: x, hint: String(pool.filter((p) => programMatches(p, f, { skip: 'fields' }) && p.field === x).length) })),
    languages: Array.from(new Set(pool.map((p) => p.language))).sort(),
    institutions: Array.from(new Set(pool.map((p) => p.schoolId))).map((id) => ({ value: id, label: SCHOOL[id].name, hint: SCHOOL[id].city })),
  }), [pool, key]); // eslint-disable-line react-hooks/exhaustive-deps
  const intakes = useMemo(() => intakeOptions(pool), [pool]);
  const years = useMemo(() => Array.from(new Set(pool.flatMap((p) => upcoming(p).map((i) => i.label.split(' ')[1])))).sort(), [pool]);
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    const n = (skip: string, test: (p: (typeof pool)[number]) => boolean) => pool.filter((p) => programMatches(p, f, { skip }) && test(p)).length;
    intakes.forEach((o) => { c['intakes:' + o] = n('intakes', (p) => p.intakes.some((i) => i.label === o && daysFrom(i.deadline) >= 0)); });
    ENG_BUCKETS.forEach((b) => { c['eng:' + b[0]] = n('eng', (p) => b[1](p.req)); });
    MORE_FILTERS.forEach((m) => { c['more:' + m] = n('more', (p) => moreTest(m, p)); });
    return c;
  }, [pool, key, intakes]); // eslint-disable-line react-hooks/exhaustive-deps

  const panel = (
    <FinderFilterPanel
      value={f as FinderFilterValues} onChange={(patch) => act.finder(patch)} intakeOptions={intakes} yearOptions={years} counts={counts} lists={lists}
      initialOpen={{ eng: true }} onReset={act.finderReset} onAskTia={() => act.tia(true)}
    />
  );

  const countryOptions = Array.from(new Set(pool.map((p) => SCHOOL[p.schoolId].country))).map((c) => ({ value: c, label: COUNTRIES[c].name, flag: c }));
  const pill = { searchable: true, clearable: true, variant: 'pill' as const };
  const hero = (
    <ProgramSearchBar
      query={q} onQueryChange={(v) => { setQ(v); if (!v) act.finder({ q: '' }); }} onSearch={() => act.finder({ q })}
      slots={{
        country: <SaSelect {...pill} icon="tc/destination" label="Country" value={f.country} display={f.country && <span className="row g8"><SaFlag code={f.country} size={20} />{COUNTRIES[f.country].name}</span>} options={countryOptions} menuWidth={280} onChange={(v) => act.finder({ country: v })} />,
        level: <SaSelect {...pill} searchable={false} icon="tc/degree-level" label="Study Level" value={f.level} options={LEVELS} menuWidth={240} onChange={(v) => act.finder({ level: v })} />,
        lead: <SaSelect {...pill} icon="tc/lead" label="For Lead" value={f.lead} display={f.lead && STUDENTS.find((x) => x.id === f.lead)?.name} options={studentOptions()} menuWidth={300} onChange={(v) => act.finder({ lead: v })} />,
        type: <SaSelect {...pill} searchable={false} icon="tc/course" label="Type" value={f.type} options={TYPES} menuWidth={220} onChange={(v) => act.finder({ type: v })} />,
      }}
    />
  );

  const leadInfo = lead && [lead.degree, lead.gpa != null && 'GPA ' + lead.gpa.toFixed(1), lead.waiver ? 'English waiver' : lead.ielts != null && (lead.test && lead.test !== 'IELTS' ? lead.test + ' ' + lead.score : 'IELTS ' + lead.ielts.toFixed(1)), lead.std && lead.std + ' ' + lead.stdScore, lead.budget && 'Budget ≤ ' + egpShort(lead.budget) + ' / year', lead.nationality].filter(Boolean).join(' · ');

  let results;
  if (!pool.length) {
    results = (
      <SaEmptyState title="Your catalog is empty" text="Program Finder searches only the schools in your agency catalog. Add schools to start finding programs.">
        <Button iconLeft="v:add" onClick={act.setupStart}>Set up your catalog</Button>
        <Button variant="text" onClick={() => { act.loadSample(); act.toast('Sample catalog loaded.'); }}>Load sample catalog</Button>
      </SaEmptyState>
    );
  } else if (!list.length) {
    results = (
      <SaEmptyState compact icon="twotone/global-search" title="No programs match" text={noMatchHint(f)}>
        <Button className="btn-s2" variant="white" onClick={() => { act.finderReset(); act.finder({ q: '', country: '', level: '', type: '' }); }}>Clear all filters</Button>
      </SaEmptyState>
    );
  } else {
    results = (
      <Fragment>
        {list.slice(0, shown).map((p) => {
          const sc = SCHOOL[p.schoolId];
          const ag = s.agreements[sc.id];
          return (
            <ProgramCard
              key={p.id} program={p} school={sc} student={lead} variant="finder" showRec
              saved={s.saved.includes(p.id)} compared={s.compare.includes(p.id)} added={s.added.includes(p.id)}
              inCatalog={!!s.catalog[sc.id]} aggregator={ag && ag.type === 'Aggregator' ? ag.aggregator || undefined : undefined}
              matchedBy={matchedBy(f.q, p, sc)}
              onSave={() => act.save(p.id)} onCompare={() => act.compare(p.id)} onAdd={() => act.add(p.id)}
              onOpenSchool={() => act.go('school-' + sc.id)}
            />
          );
        })}
        {list.length > shown && <Button variant="white" className="btn-s1 loadmore" onClick={() => setShown(shown + 10)}>Show {Math.min(10, list.length - shown)} more of {list.length - shown}</Button>}
      </Fragment>
    );
  }

  const tray = s.added.length
    ? { kind: 'proposal' as const, ids: s.added, key: 'added' as const }
    : s.compare.length ? { kind: 'compare' as const, ids: s.compare, key: 'compare' as const } : null;
  const first = tray && PROGRAM[tray.ids[0]];

  return (
    <div className={'page col g16' + (s.tiaOpen ? ' tia-on' : '') + (s.tiaBusy ? ' tia-busy' : '')}>
      {hero}
      {lead && <LeadBar name={lead.name} title={f.lead ? undefined : 'Checking fit for the details in Student Details'} info={leadInfo || undefined} onClear={() => { act.finder({ lead: '' }); }} />}
      <div className="fmain">
        {!mobile && panel}
        <div className="col g16 f1 minw0">
          {s.tiaBusy ? <TiaSearching /> : (
            <Fragment>
              <ResultsHeader
                title={plural(list.length, 'program') + ' at ' + nSchools + ' ' + (nSchools === 1 ? 'institution' : 'institutions')}
                subtitle={(f.nonPartner ? 'Including non-partner schools' : 'Your agency catalog only') + (lead ? ' · ' + els.filter((k) => k === 'meets').length + ' meet requirements · ' + els.filter((k) => k === 'close').length + ' close' : '')}
              >
                {mobile && <Button variant="white" className="btn-s1" onClick={() => setFd(true)}><SaIcon name="twotone/filter-search" size={20} color="var(--c-grey-800)" />Filters{actv.length ? ' (' + actv.length + ')' : ''}</Button>}
                <SaSelect variant="sort" label="Sort" value={f.sort} options={SORTS} align="right" menuWidth={220} searchable={false} onChange={(v) => act.finder({ sort: v })} />
              </ResultsHeader>
              <ActiveFilters filters={actv} onClearAll={act.finderReset} />
              {results}
            </Fragment>
          )}
        </div>
      </div>
      {tray && first && (
        <CompareTray
          kind={tray.kind} count={tray.ids.length} first={{ name: first.name, school: SCHOOL[first.schoolId] }} leadName={lead?.name}
          onRemoveFirst={() => (tray.key === 'added' ? act.add(first.id) : act.compare(first.id))} onClear={() => act.clearTray(tray.key)}
          onCompare={() => { if (tray.key === 'added') act.compareAdded(); act.go('compare'); }} onBuild={() => act.startDraft()}
        />
      )}
      {s.tiaOpen && (
        <TiaPanel
          typing messages={tia.messages} input={tia.input} busy={tia.busy} working={s.tiaBusy} phase={s.tiaPhase}
          onInput={tia.setInput} onSend={tia.submit} onChip={tia.onChip} onAction={tia.onAction} onShowAll={tia.showAll}
          onClose={() => act.tia(false)} onNewChat={tia.reset}
        />
      )}
      {mobile && (
        <Drawer open={fd} title="Filters" width={360} onClose={() => setFd(false)} footer={<Button className="w-full" onClick={() => setFd(false)}>Show {plural(list.length, 'program')}</Button>}>
          {panel}
        </Drawer>
      )}
    </div>
  );
}

/** What the search text matched when it is not in the program, school or short name (the card's "Matches “…” in city: Berlin" line). */
function matchedBy(query: string, p: (typeof PROGRAM)[string], sc: (typeof SCHOOL)[string]) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return undefined;
  const ws = q.split(/\s+/);
  if (ws.every((w) => (p.name + ' ' + sc.name + ' ' + sc.short).toLowerCase().includes(w))) return undefined;
  const hit = ([['field', p.field], ['city', sc.city], ['country', COUNTRIES[sc.country].name], ['level', p.level]] as const).find(([, v]) => ws.some((w) => String(v).toLowerCase().includes(w)));
  return hit ? { query: query.trim(), field: hit[0], value: String(hit[1]) } : undefined;
}

/** `#sa/finder` — Program Finder: search bar, student bar, filter panel, results with sort, trays and the Ask Tia panel. */
export const Default = ({ preset, screen }: { preset?: SaPreset; screen?: string } = {}) => <SaGate screen={screen} route="sa/finder" what="Program Finder" preset={preset}><Finder /></SaGate>;

/** The page at its address: `#sa/finder` or `#sa/finder/<screen>`. */
export const Routed = () => <Default screen={useParams().screen ?? 'finder'} />;
