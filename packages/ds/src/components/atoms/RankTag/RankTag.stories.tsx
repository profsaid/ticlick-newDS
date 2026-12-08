import type { Meta, StoryObj } from '@storybook/react';
import { RankTag } from './RankTag';

const meta = {
  title: 'Atoms/Rank Tag',
  component: RankTag,
  args: { value: 'Hot' },
  argTypes: { value: { control: 'select', options: ['Hot', 'Warm', 'Cold', '—', 'Other'] } },
} satisfies Meta<typeof RankTag>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Hot: Story = {};
export const Warm: Story = { args: { value: 'Warm' } };
export const Cold: Story = { args: { value: 'Cold' } };
export const Empty: Story = { args: { value: '—' } };
export const Unknown: Story = { args: { value: 'Other' }, name: 'Other wording' };
