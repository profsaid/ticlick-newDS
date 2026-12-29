import { useEffect, useMemo, type MouseEvent, type ReactNode } from 'react';
import { SchoolPage } from '../pages/SchoolPage';
import { PageFrame } from '@/components/templates/PageFrame';
import { Loader } from '@/components/atoms/Loader';
import { Toast } from '@/components/molecules/Toast';
import { registerSaCatalog, type Program, type School, type Student } from '@/components/study-abroad/_shared/saData';
import '@/components/study-abroad/_shared/sa-base.css';
import '@/components/study-abroad/_shared/sa-app.css';
import { useResource } from '@crm/data';
import { LoadError } from '@crm/shared/states/LoadError';
import { act, resetSaApp, seedSaApp, useSaApp, type SaSeed } from './store';

/** Puts the page in a state before it first draws (stories). The page state is reset first, so stories do not leak into each other. */
export type SaPreset = (a: typeof act) => void;

/** Reads the four Program Finder resources through the data layer, hands them to the Study Abroad helpers and the page state, then shows the page. */
export function SaGate({ route, what, preset, children }: { route: string; what: string; preset?: SaPreset; children: ReactNode }) {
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
        : loaded ? <Host route={route}>{children}</Host>
        : <Loader />}
    </PageFrame>
  );
}

/** The embedded app's host: white, fills the area under the status bar, shows the app's toasts. */
function Host({ route, children }: { route: string; children: ReactNode }) {
  const s = useSaApp();
  /* Program Finder is the other side of the embedded app: going there leaves a school page */
  useEffect(() => { if (route === 'sa/finder') act.closeSchool(); }, [route]);
  /* links inside the cards (`#school-<id>`) open the school page */
  const onClick = (e: MouseEvent) => {
    const href = (e.target as HTMLElement).closest('a')?.getAttribute('href');
    if (!href?.startsWith('#school-')) return;
    e.preventDefault();
    act.openSchool(href.slice('#school-'.length));
    if (route !== 'sa/catalog') location.hash = 'sa/catalog';
  };
  return (
    <div className="sa-root h-full bg-white overflow-hidden">
      <div className="app">
        <div className="main">
          <main className="scroll" id="scroller" onClick={onClick}>{route === 'sa/catalog' && s.view ? <SchoolPage id={s.view} /> : children}</main>
        </div>
      </div>
      {s.toasts.slice(-1).map((t) => <Toast key={t.id} open message={t.msg} onClose={() => act.dismiss(t.id)} />)}
    </div>
  );
}
