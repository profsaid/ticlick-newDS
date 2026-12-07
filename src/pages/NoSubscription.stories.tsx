import type { Meta, StoryObj } from '@storybook/react';
import { MessagePage } from '@/components/templates/MessagePage';
import { Button } from '@/components/atoms/Button';

export default { title: 'Pages/Study Abroad/Not In Plan', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;

const FEAT: [string, string][] = [
  ['Program Finder', 'Search, compare and shortlist programs for a student.'],
  ['Catalog Setup', 'The schools and universities your agency works with.'],
  ['Proposals', 'Send a student a shortlist of programs to choose from.'],
  ['Leads, Programs and Participants', 'Manage study abroad students in their own lists and core application.'],
];

/** Any `#sa/*` route while `S.saSub` is false — `pgNoSub`: Study Abroad is not in the agency's plan; the menu items show the lock. */
export const Default: Story = {
  render: () => (
    <MessagePage route="sa/tracker" saLocked layout="padded">
      <div className="p-6 min-h-full flex flex-col">
        <div className="card flex-1 flex items-center justify-center px-8 py-10 text-center">
          <div className="w-full max-w-[880px]">
            <div className="w-16 h-16 rounded-full bg-primary-50 border border-primary-200 flex items-center justify-center mx-auto"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--c-primary-1000)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg></div>
            <h1 className="text-2xl font-semibold text-grey-1000 mt-4">Study Abroad isn't in your plan</h1>
            <p className="text-sm text-grey-600 mt-2 max-w-[520px] mx-auto">Study Abroad helps your agency place students in schools and universities abroad. Subscribe to unlock it.</p>
            <div className="grid grid-cols-2 gap-3 mt-6 text-left">
              {FEAT.map(([t, d]) => <div key={t} className="rounded-xl border border-primary-200 bg-white p-4"><div className="text-sm font-semibold text-grey-1000">{t}</div><div className="text-sm text-grey-600 mt-1">{d}</div></div>)}
            </div>
            <div className="mt-6 aspect-video w-full rounded-xl bg-primary-50 border border-dashed border-primary-300 flex flex-col items-center justify-center gap-2">
              <button type="button" className="w-14 h-14 rounded-full bg-primary-1000 text-white flex items-center justify-center" aria-label="Play video"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg></button>
              <div className="text-xs text-grey-600">Video not added yet</div>
            </div>
            <Button size="48" className="px-6 mt-6">Go to Subscriptions</Button>
          </div>
        </div>
      </div>
    </MessagePage>
  ),
};
