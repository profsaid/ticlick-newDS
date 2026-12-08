// Page `Announcements` — one component per state; ../routes.tsx says which one each route renders.
import { ListPage } from '@/components/templates/ListPage';
import { FixtureTable } from '@crm/shared/table/TablePage';
import type { ResourceKey } from '@crm/data';

/** `#announcements` — `pgAnnouncements`: four sample announcements. */
export const Default = () => <ListPage route="announcements"><FixtureTable fixture={'announcements' satisfies ResourceKey} add="Add Announcement" /></ListPage>;
