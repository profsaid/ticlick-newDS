import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '@/components/atoms/Button';
import { IconButton } from '@/components/atoms/IconButton';
import { Drawer } from './Drawer';

const FOOT = (
  <>
    <Button variant="white" size="48" className="flex-1 justify-center">Cancel</Button>
    <Button variant="primary" size="48" className="flex-1 justify-center">Add Column</Button>
  </>
);
const BODY = (
  <div className="flex flex-col gap-5">
    <div>
      <label className="text-sm font-medium text-grey-1000 mb-2 block" htmlFor="dr-n">Column Name <span className="text-red-600">*</span></label>
      <input id="dr-n" className="inp" placeholder="Enter column name" />
    </div>
    <div className="rounded-xl bg-primary-50 px-3 py-2.5 text-xs text-grey-700">The column is added to this table for every row, empty at first.</div>
  </div>
);
const PV_HEAD = (
  <div className="h-14 shrink-0 px-3 bg-white border-b border-primary-200 flex items-center gap-1">
    <span className="text-sm text-grey-600 ml-1 tabular-nums">1 of 24</span>
    <div className="ml-auto flex items-center gap-1">
      <IconButton icon="p:x" iconSize={18} size="36" aria-label="Close preview" />
    </div>
  </div>
);

const meta = {
  title: 'Molecules/Drawer',
  component: Drawer,
  args: { title: 'Add Column', inline: true, open: true, footer: FOOT, children: BODY, width: 420 },
  argTypes: {
    title: { control: 'text' },
    overlay: { control: 'select', options: ['dim', 'light', 'none'] },
    width: { control: 'select', options: [420, 440, 480] },
    open: { control: 'boolean' },
    inline: { control: 'boolean', description: 'Stories draw it in a stage; the prototype fixes it to the window.' },
    inlineHeight: { control: { type: 'number', min: 300, max: 982 } },
    header: { control: false },
    footer: { control: false },
    onClose: { control: false },
  },
} satisfies Meta<typeof Drawer>;
export default meta;
type Story = StoryObj<typeof meta>;

/** `.overlay` backdrop (45 % ink) + `.col-drawer`. */
export const DimOverlay: Story = {};
/** `.overlay.fdrawer`: 6 % backdrop (Filter drawer). */
export const LightOverlay: Story = { args: { overlay: 'light', width: 440, title: 'Filter' } };
/** No backdrop: `.pv-drawer`, the page behind stays usable (record preview). */
export const NoOverlay: Story = { args: { overlay: 'none', width: 480, title: 'Aya Alaa preview', header: PV_HEAD, footer: undefined, bodyClassName: 'p-4', children: <div className="text-sm text-grey-800">Preview content.</div> } };
export const NoFooter: Story = { args: { footer: undefined } };
