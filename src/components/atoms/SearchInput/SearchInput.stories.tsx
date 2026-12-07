import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { SearchInput } from './SearchInput';

const meta = {
  title: 'Atoms/Search Input',
  component: SearchInput,
  args: { variant: 'toolbar', placeholder: 'Search leads' },
  argTypes: { variant: { control: 'select', options: ['toolbar', 'menu', 'side'] } },
} satisfies Meta<typeof SearchInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Toolbar: Story = { args: { value: '' }, render: (a) => { const [v, setV] = useState(String(a.value ?? '')); return <SearchInput {...a} value={v} onChange={(e) => setV(e.target.value)} onClear={() => setV('')} />; } };
export const ToolbarWithClear: Story = { args: { value: 'Ahmad' }, render: (a) => { const [v, setV] = useState(String(a.value ?? '')); return <SearchInput {...a} value={v} onChange={(e) => setV(e.target.value)} onClear={() => setV('')} />; } };
export const InMenu: Story = {
  args: { variant: 'menu', placeholder: 'Search…' },
  decorators: [(S) => <div className="ddm w-[260px]"><S /></div>],
};
export const SideMenu: Story = {
  args: { variant: 'side' },
  decorators: [(S) => <div className="bg-sidemenu-bg p-4 w-[264px]"><S /></div>],
};
