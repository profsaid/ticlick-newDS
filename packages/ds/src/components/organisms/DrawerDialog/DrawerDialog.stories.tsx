import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '@/components/atoms/Button';
import { DrawerDialog } from './DrawerDialog';

const BODY = (
  <div className="flex flex-col gap-4">
    <div>
      <label className="text-sm font-medium text-grey-900 mb-1.5 block" htmlFor="dd-i">Interviewer</label>
      <input id="dd-i" className="inp" placeholder="Choose interviewer" />
    </div>
    <div className="text-sm text-grey-700">The interview is added to the participant timeline once it is scheduled.</div>
  </div>
);
const PEOPLE = ['Mohamed Saeed', 'Ahmad Al-Mashaikh', 'Saad Mohamed', 'Aya Alaa'];
const SUB = {
  title: 'Choose interviewer',
  children: (
    <div className="flex flex-col gap-1">
      {PEOPLE.map((n) => <button key={n} type="button" className="h-10 px-3 rounded-lg text-left text-sm text-grey-900 hover:bg-primary-50">{n}</button>)}
    </div>
  ),
  actions: [{ label: 'Cancel' }, { label: 'Select', variant: 'primary' as const }],
};

const meta = {
  title: 'Organisms/DrawerDialog',
  component: DrawerDialog,
  args: {
    title: 'Schedule interview',
    open: true,
    inline: true,
    children: BODY,
    actions: [{ label: 'Cancel' }, { label: 'Schedule', variant: 'primary' }],
    motion: 'none',
  },
  argTypes: {
    title: { control: 'text' },
    open: { control: 'boolean' },
    motion: { control: 'select', options: ['auto', 'none'] },
    closing: { control: 'boolean' },
    inline: { control: 'boolean', description: 'Stories draw it in a stage; the prototype covers the window.' },
    inlineHeight: { control: { type: 'number', min: 300, max: 982 } },
    sub: { control: false },
    actions: { control: 'object' },
    onClose: { control: false },
    onClosed: { control: false },
  },
} satisfies Meta<typeof DrawerDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Full-height 440 px drawer: fixed header and footer, scrolling body. Shown without motion so it can be inspected. */
export const Drawer: Story = {};
/** A second drawer opens to the left of the main one (shorter card, bottom aligned); the main drawer stays visible behind it. */
export const WithSubDrawer: Story = { args: { sub: SUB } };
/** Mid-entry: the real slide-in (`drawer-in` 260 ms, `sub-in`). Replays when the story reloads; use the toggle story to see it live. */
export const OpenMotion: Story = { args: { motion: 'auto', sub: SUB } };
/** The exit classes frozen on (`drawer-out`, `sub-out`, `ovl-out`) — what the drawer does for 220 ms before it is removed. */
export const CloseMotion: Story = { args: { motion: 'auto', closing: true, sub: SUB } };
/** `motion: none` — what the prototype does under `prefers-reduced-motion` (CSS removes every drawer / sub animation): the drawer just appears and disappears. */
export const ReducedMotion: Story = { args: { motion: 'none', sub: SUB } };

/** Live open / close with the real motion (sub-drawer in / out as well). */
export const OpenAndClose: Story = {
  args: { motion: 'auto' },
  render: (args) => {
    const [open, setOpen] = useState(false);
    const [sub, setSub] = useState(false);
    return (
      <div>
        <div className="flex gap-3 mb-3">
          <Button size="40" onClick={() => setOpen((o) => !o)}>{open ? 'Close drawer' : 'Open drawer'}</Button>
          <Button size="40" variant="white" onClick={() => setSub((s) => !s)}>{sub ? 'Hide' : 'Show'} sub-drawer</Button>
        </div>
        <DrawerDialog
          {...args}
          open={open}
          onClose={() => { setOpen(false); setSub(false); }}
          sub={sub ? { ...SUB, onClose: () => setSub(false) } : undefined}
        />
      </div>
    );
  },
};
