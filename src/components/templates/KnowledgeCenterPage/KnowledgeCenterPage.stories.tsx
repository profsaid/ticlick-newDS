import type { Meta, StoryObj } from '@storybook/react';
import { KnowledgeCenterPage } from './KnowledgeCenterPage';
import { Card } from '@/components/molecules/Card';
import { Tag } from '@/components/atoms/Tag';
import { Icon } from '@/components/atoms/Icon';

const meta: Meta<typeof KnowledgeCenterPage> = { title: 'Templates/KnowledgeCenterPage', component: KnowledgeCenterPage, parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj<typeof KnowledgeCenterPage>;

const Body = (
  <>
    <Card className="!rounded-xl p-6 mb-4">
      <div className="text-xl font-medium text-grey-1000">How can we help?</div>
      <label className="mt-3 h-11 rounded-xl border border-primary-200 bg-primary-30 flex items-center gap-2 px-3 text-sm max-w-xl"><Icon name="v:search" size={18} /><input className="flex-1 bg-transparent outline-none" placeholder="Search articles .." aria-label="Search articles" /></label>
    </Card>
    <div className="grid grid-cols-3 gap-4">
      {[['Getting started with Ticlick', 'Basics'], ['Import leads from Excel', 'Leads'], ['Build a program with stages', 'Programs']].map(([t, c]) => (
        <button key={t} type="button" className="card !rounded-xl p-4 text-left"><Tag tone="primary" className="!h-6 !text-xs">{c}</Tag><div className="mt-2 text-sm font-medium text-grey-1000">{t}</div></button>
      ))}
    </div>
  </>
);

/** Search card and the article grid. */
export const Default: Story = { render: () => <KnowledgeCenterPage>{Body}</KnowledgeCenterPage> };
/** Side menu collapsed. */
export const SidebarCollapsed: Story = { render: () => <KnowledgeCenterPage menuCollapsed>{Body}</KnowledgeCenterPage> };
