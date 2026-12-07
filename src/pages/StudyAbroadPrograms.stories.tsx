import type { Meta, StoryObj } from '@storybook/react';
import { ListPage } from '@/components/templates/ListPage';
import { Card } from '@/components/molecules/Card';
import { Button } from '@/components/atoms/Button';
import { TableToolbar } from '@/components/organisms/TableToolbar';
import { FixturePageTable } from './_shared/PaxCard';
import type { TableFixture } from './_shared/cells';
import data from './fixtures/sa_programs.json';

export default { title: 'Pages/Programs/Study Abroad Programs', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;

/** `#sa/programs` — `pgProgsSa`: Program Finder button, countries as flags. */
export const Default: Story = {
  render: () => (
    <ListPage route="sa/programs">
      <Card className="overflow-hidden"><TableToolbar variant="list" addLabel="Add" extra={<Button variant="white" iconLeft="tc:program-finder" iconSize={20}>Program Finder</Button>} /><FixturePageTable fixture={data as unknown as TableFixture} /></Card>
    </ListPage>
  ),
};
