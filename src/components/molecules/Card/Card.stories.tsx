import type { Meta, StoryObj } from '@storybook/react';
import { Card } from './Card';
import { Icon } from '@/components/atoms/Icon';
import { Button } from '@/components/atoms/Button';

const meta = {
  title: 'Molecules/Card',
  component: Card,
  decorators: [(S) => <div style={{ width: 420 }}><S /></div>],
  argTypes: { variant: { control: 'select', options: ['plain', 'wcard', 'titled', 'dashboard', 'field'] }, icon: { control: false }, right: { control: false } },
} satisfies Meta<typeof Card>;
export default meta;
type Story = StoryObj<typeof meta>;

const body = <div className="text-sm text-grey-900">Card content</div>;

/** `.card`: 16 px radius, primary-200 border. */
export const Plain: Story = { args: { variant: 'plain', className: 'p-4', children: body } };
/** `.wcard`: 12 px radius, primary-100 border. */
export const Wcard: Story = { args: { variant: 'wcard', className: 'p-4', children: body } };
/** `npCard`: title row. */
export const Titled: Story = { args: { variant: 'titled', title: 'English Level', children: body } };
/** `npCard` with a right action. */
export const TitledWithRightAction: Story = { args: { variant: 'titled', title: 'Need Attention', right: <Button variant="white" size="32">View all</Button>, children: body } };
/** `dcard`: dashboard card, icon and 24 px title. */
export const Dashboard: Story = { args: { variant: 'dashboard', title: 'Lead Priority', icon: <Icon name="v:flame" size={24} color="var(--c-primary-1000)" />, children: body } };
/** `fcard`: wcard with a grey caption. */
export const Field: Story = { args: { variant: 'field', title: 'Full name', children: body } };
