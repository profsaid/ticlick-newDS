import type { Meta, StoryObj } from '@storybook/react';
import { ListPage } from '@/components/templates/ListPage';
import { FixtureTable } from './_shared/TablePage';
import type { TableFixture } from './_shared/cells';
import data from './fixtures/universities.json';

export default { title: 'Pages/Admin/Local Universities', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;

/** `#universities` — `pgUniversities`: eight sample universities, Export + Add University. */
export const Default: Story = { render: () => <ListPage route="universities"><FixtureTable fixture={data as unknown as TableFixture} add="Add University" exportBtn /></ListPage> };
