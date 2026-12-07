import type { Meta, StoryObj } from '@storybook/react';
import { KnowledgeCenterPage } from '@/components/templates/KnowledgeCenterPage';
import { Card } from '@/components/molecules/Card';
import { Tag } from '@/components/atoms/Tag';
import { Icon } from '@/components/atoms/Icon';

export default { title: 'Pages/Help/Knowledge Center', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;

const ARTICLES = [['Getting started with Ticlick', 'Basics', '5 min'], ['Import leads from Excel', 'Leads', '3 min'], ['Build a program with stages', 'Programs', '8 min'], ['Send WhatsApp reminders', 'Reminders', '4 min'], ['Invoices and payments', 'Accounting', '6 min'], ['Roles & permissions', 'System Users', '4 min']];

/** `#knowledge-center` — `pgKnowledge`: search card and six articles. */
export const Default: Story = {
  render: () => (
    <KnowledgeCenterPage>
      <Card className="!rounded-xl p-6 mb-4 flex items-center gap-4">
        <div className="flex-1">
          <div className="text-xl font-medium text-grey-1000">How can we help?</div>
          <label className="mt-3 h-11 rounded-xl border border-primary-200 bg-primary-30 flex items-center gap-2 px-3 text-sm max-w-xl"><Icon name="v:search" size={18} /><input className="flex-1 bg-transparent outline-none" placeholder="Search articles .." aria-label="Search articles" /></label>
        </div>
      </Card>
      <div className="grid grid-cols-3 gap-4">
        {ARTICLES.map(([t, c, m]) => (
          <button key={t} type="button" className="card !rounded-xl p-4 text-left hover:border-primary-1000 transition">
            <Tag tone="primary" className="!h-6 !text-xs">{c}</Tag>
            <div className="text-base font-medium text-grey-1000 mt-2">{t}</div>
            <div className="text-xs text-grey-600 mt-1">{m} read</div>
          </button>
        ))}
      </div>
    </KnowledgeCenterPage>
  ),
};
