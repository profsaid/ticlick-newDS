import type { Meta, StoryObj } from '@storybook/react';
import { ListPage } from '@/components/templates/ListPage';
import { FixtureTable } from './_shared/TablePage';
import type { TableFixture } from './_shared/cells';
import data from './fixtures/announcements.json';

export default { title: 'Pages/Admin/Announcements', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;

/** `#announcements` — `pgAnnouncements`: four sample announcements. */
export const Default: Story = { render: () => <ListPage route="announcements"><FixtureTable fixture={data as unknown as TableFixture} add="Add Announcement" /></ListPage> };
