import { Fragment, useEffect, useLayoutEffect, useMemo, type MouseEvent, type ReactNode } from 'react';
import { SchoolPage } from '../pages/SchoolPage';
import { ProgramPage } from '../pages/ProgramPage';
import { SetupWizard } from '../pages/SetupWizard';
import { ComparePage } from '../pages/ComparePage';
import { ProposalBuilder } from '../pages/ProposalBuilder';
import { ProposalPreview } from '../pages/ProposalPreview';
import { PageFrame } from '@/components/templates/PageFrame';
import { Loader } from '@/components/atoms/Loader';
import { clsx } from 'clsx';
import { SaIcon } from '@/components/study-abroad/_shared/SaIcon';
import '@/components/study-abroad/_shared/sa-screens.css';
import { registerSaCatalog, type Program, type School, type Student } from '@/components/study-abroad/_shared/saData';
import '@/components/study-abroad/_shared/sa-base.css';
import '@/components/study-abroad/_shared/sa-app.css';
import { useResource } from '@crm/data';
import { LoadError } from '@crm/shared/states/LoadError';
import { act, FIRST_SCREEN, getSaApp, parseRoute, resetSaApp, saGroup, seedSaApp, useSaApp, type SaSeed } from './store';

/** Puts the page in a state before it first draws (stories). The page state is reset first, so stories do not leak into each other. */
export type SaPreset = (a: typeof act) => void;

/** Reads the four Program Finder resources through the data layer, hands them to the Study Abroad helpers and the page state, then shows the page. */
export function SaGate({ route, screen, what, preset, children }: { route: string; screen?: string; what: string; preset?: SaPreset; children: ReactNode }) {
  const schools = useResource('sa_finder__schools');
  const programs = useResource('sa_finder__programs');
  const students = useResource('sa_finder__students');
  const catalog = useResource('sa_finder__catalog');
  const all = [schools, programs, students, catalog];
  const failed = all.find((q) => q.isError);
  const ready = all.every((q) => q.data);
  // One registration per set of loaded data; the page state is seeded only the first time (it keeps what the user did).
  const loaded = useMemo(() => {
    if (!ready) return false;
    registerSaCatalog({ schools: schools.data as unknown as School[], programs: programs.data as unknown as Program[], students: students.data as unknown as Student[] });
    seedSaApp(catalog.data as unknown as SaSeed);
    if (preset) { resetSaApp(); preset(act); }
    return true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, schools.data, programs.data, students.data, catalog.data]);
  return (
    <PageFrame route={route}>
      {failed ? <LoadError what={what} onRetry={() => all.forEach((q) => void q.refetch())} />
        : loaded ? <Host route={route} screen={screen}>{children}</Host>
        : <Loader />}
    </PageFrame>
  );
}

/** Fills the area under the status bar and shows the pages' toasts. The address picks the screen (`screen` = the part after `sa/finder/`), so refresh, Back and shared links work; stories have no address and pass none. */
function Host({ route, screen: asked, children }: { route: string; screen?: string; children: ReactNode }) {
  const s = useSaApp();
  /* `syncFrame`: arriving on a CRM page whose inner address belongs to the other one goes to that page's first screen */
  const here = saGroup(s.route.name) === route;
  useLayoutEffect(() => {
    const cur = getSaApp().route;
    const want = parseRoute(asked ?? FIRST_SCREEN[route]);
    if (asked === undefined ? saGroup(cur.name) !== route : cur.name !== want.name || cur.id !== want.id) act.enter(want);
  }, [route, asked]);
  /* the app's own links (`#school-<id>`, `#program-<id>`) stay inside the app */
  const onClick = (e: MouseEvent) => {
    const href = (e.target as HTMLElement).closest('a')?.getAttribute('href');
    if (!href || !/^#(school|program)-/.test(href)) return;
    e.preventDefault();
    act.go(href.slice(1));
  };
  const { name, id } = s.route;
  const key = name + (id || '');
  useEffect(() => { const sc = document.getElementById('scroller'); if (sc) sc.scrollTop = 0; }, [key]);
  const screen = !here ? null
    : name === 'school' ? <SchoolPage key={key} id={id!} />
    : name === 'program' ? <ProgramPage key={key} id={id!} />
    : name === 'setup' ? <SetupWizard key={key} />
    : name === 'compare' ? <ComparePage key={key} />
    : name === 'builder' ? <ProposalBuilder key={key} />
    : name === 'preview' || name === 'proposal' ? <ProposalPreview key={key} />
    : <Fragment key={key}>{children}</Fragment>;
  return (
    <div className="sa-root h-full bg-white overflow-hidden">
      <div className="app">
        <div className="main">
          <main className="scroll" id="scroller" onClick={onClick}>{screen}</main>
        </div>
      </div>
      <div className="sa-screens">
        <div className="toasts" aria-live="polite">{s.toasts.map((t) => (
          <div key={t.id} className="toast" role="status">
            <span className={clsx('ti', t.kind === 'info' && 'info', t.kind === 'error' && 'err')}><SaIcon name={t.kind === 'info' ? 'outline/info-circle' : t.kind === 'error' ? 'outline/danger' : 'bold/tick-circle'} size={16} /></span>
            <span>{t.msg}</span>
            <button type="button" aria-label="Dismiss" onClick={() => act.dismiss(t.id)}><SaIcon name="linear/close-square" size={16} /></button>
          </div>
        ))}</div>
      </div>
    </div>
  );
}
