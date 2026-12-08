import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Icon } from '@/components/atoms/Icon';
import { IconButton } from '@/components/atoms/IconButton';
import { Popover } from './Popover';

const FOOT = (
  <div className="grid grid-cols-2 gap-3">
    <button className="h-11 rounded-xl text-sm font-semibold bg-primary-1000 text-white hover:bg-primary-900">Create View</button>
    <button className="h-11 rounded-xl border text-sm font-semibold border-primary-1000 text-primary-1000 hover:bg-primary-50">Clear Filter</button>
  </div>
);
const HEAD = (
  <div className="ff-head">
    <span className="text-base font-semibold text-grey-1000">Filter</span>
    <span className="tab-n ml-1.5">2</span>
    <span className="ml-auto flex items-center gap-1">
      <IconButton icon="p:x" iconSize={16} size="32" radius="lg" aria-label="Close filters" />
    </span>
  </div>
);
const OPTS = ['Today', 'Yesterday', 'Last 7 days', 'Last 30 days'];

const meta = {
  title: 'Molecules/Popover',
  component: Popover,
  args: { open: true },
  argTypes: {
    width: { control: { type: 'number', min: 200, max: 480, step: 10 } },
    maxHeight: { control: 'text' },
    open: { control: 'boolean' },
    anchor: { control: false },
    onClose: { control: false },
    header: { control: false },
    footer: { control: false },
  },
} satisfies Meta<typeof Popover>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Header + scrolling body + footer (the Filters panel). */
export const HeaderBodyFooter: Story = {
  args: {
    width: 400,
    maxHeight: 'min(640px,calc(100vh - 140px))',
    'aria-label': 'Filters',
    header: HEAD,
    footer: FOOT,
    children: <div className="text-sm text-grey-800 py-6">Filter fields go here.</div>,
  },
};
/** Body only, `p-2` (column filter, date presets). */
export const BodyOnly: Story = {
  args: {
    width: 260,
    className: 'p-2',
    'aria-label': 'Filter Created',
    children: (
      <div className="flex flex-col">
        {OPTS.map((o, i) => (
          <button key={o} type="button" className={`opt ${i === 1 ? 'on' : ''}`}>
            <span className="flex-1 text-left">{o}</span>
            {i === 1 ? <Icon name="v:tickCircle" size={16} color="var(--c-primary-1000)" /> : null}
          </button>
        ))}
      </div>
    ),
  },
};
/** Card with padding `p-4` (program start / end date). */
export const Padded: Story = {
  args: {
    width: 380,
    className: 'p-4',
    'aria-label': 'Program start and end date',
    children: <div className="text-sm text-grey-800">Any content, 16 px inside the border.</div>,
  },
};

/** Positioned mode: portalled to `body`, `position:fixed` 6 px under the trigger, clamped into the window. */
export const Anchored: Story = {
  args: BodyOnly.args,
  render: (args) => {
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    const [open, setOpen] = useState(true);
    return (
      <div style={{ height: 360 }}>
        <button ref={setAnchor} type="button" className="btn btn-w h-10 px-4" aria-haspopup="dialog" onClick={() => setOpen((o) => !o)}>Created</button>
        <Popover {...args} anchor={anchor} open={open && !!anchor} onClose={() => setOpen(false)} />
      </div>
    );
  },
};
