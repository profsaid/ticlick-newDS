// Page `CeTracker` — one component per state; ../routes.ts says which one each route renders.
import { useState } from 'react';
import { ListPage } from '@/components/templates/ListPage';
import { Icon } from '@/components/atoms/Icon';
import { ProgramChip } from '@/components/molecules/ProgramChip';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { TrackerStatusTabs, type TrackerView } from '@/components/organisms/TrackerStatusTabs';
import { PaxCard, FixturePageTable } from '@crm/shared/table/PaxCard';
import { useFixtureTabs } from '@crm/shared/table/useTableFixture';
import type { ResourceKey } from '@crm/data';

/** One resource per view: Active = the first stage tab (Profile); Completed, Exited, Archived = the v1.1.0 status tabs. */
const VIEWS: Record<TrackerView, ResourceKey> = { Active: 'tracker', Completed: 'tracker__completed', Exited: 'tracker__exited', Archived: 'tracker__archived' };
const STATUS_TABS = ['Completed', 'Exited', 'Archived'];

const Page = ({ view: first }: { view: TrackerView }) => {
  const [view, setView] = useState<TrackerView>(first);
  const t = useFixtureTabs('tracker');
  const n = (label: string) => Number(t.items.find((x) => x.label === label)?.count?.replace(/,/g, '') ?? 0);
  const stages = t.items.filter((x) => !STATUS_TABS.includes(x.label)).map((x) => ({ stage: x.label, count: n(x.label) }));
  return (
    <ListPage route="tracker" chips={<ProgramChip variant="toolbar" label="Travel in Turkey" count={300} />}>
      <PaxCard>
        {/* A stage tab = the Active view. Only the Profile stage's rows are in the sample data (gap). */}
        <TrackerStatusTabs stages={stages} stage="Profile" view={view} counts={{ Completed: n('Completed'), Exited: n('Exited'), Archived: n('Archived') }}
          onStageChange={() => setView('Active')} onViewChange={setView} />
        <TableToolbar variant="participants" layout="table" extra={<button type="button" className="btn btn-p h-10 px-4" aria-label="Add"><Icon name="v:plus" size={18} />Add</button>} />
        <FixturePageTable key={view} fixture={VIEWS[view]} />
      </PaxCard>
    </ListPage>
  );
};

/** `#tracker` — `paxPage('ceTrack')`, Active view: stage tabs with counts, then Completed / Exited / Archived (v1.1.0), Table / Kanban switch, the prototype's first 25 participants with the Participant status column and the Preview + ⋮ actions. */
export const Default = () => <Page view="Active" />;
/** Completed tab (v1.1.0): the 6 completed participants. */
export const Completed = () => <Page view="Completed" />;
/** Exited tab (v1.1.0): the 19 exited participants, status tag with the reason. */
export const Exited = () => <Page view="Exited" />;
/** Archived tab (v1.1.0): archived Completed and Exited records. */
export const Archived = () => <Page view="Archived" />;
