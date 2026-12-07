import type { Meta, StoryObj } from '@storybook/react';
import { ListPage } from '@/components/templates/ListPage';
import { ProgramChip } from '@/components/molecules/ProgramChip';
import { StatCardGroup } from '@/components/molecules/StatCard';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { PaxCard, FixturePageTable } from './_shared/PaxCard';
import type { TableFixture } from './_shared/cells';
import data from './fixtures/sa_documents.json';

export default { title: 'Pages/Study Abroad/Documents', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;

/** `#sa/documents` — `pgSaDocs`: document totals card, then the per-student document table. */
export const Default: Story = {
  render: () => (
    <ListPage route="sa/documents" chips={<ProgramChip variant="toolbar" label="All programs" count={2400} />}>
      <StatCardGroup items={[{ label: 'Pending', value: '2667', unit: 'DOCUMENTS' }, { label: 'Approved', value: '8498', unit: 'DOCUMENTS' }, { label: 'Rejected', value: '167', unit: 'DOCUMENTS' }, { label: 'Not uploaded', value: '668', unit: 'DOCUMENTS' }]} />
      <PaxCard><TableToolbar variant="list" showAdd={false} />
        <div className="flex items-center gap-4 text-xs text-grey-600 px-6 pt-1 pb-3"><span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-secondary-1000"></span>Required by the program</span></div>
        <FixturePageTable fixture={data as unknown as TableFixture} /></PaxCard>
    </ListPage>
  ),
};
