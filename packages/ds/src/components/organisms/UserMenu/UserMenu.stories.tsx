import type { Meta, StoryObj } from '@storybook/react';
import { UserMenu } from './UserMenu';

const meta = {
  title: 'Organisms/UserMenu',
  component: UserMenu,
  args: { inline: true, current: 0, sound: true },
  argTypes: { sound: { control: 'boolean' }, current: { control: 'number' }, onOrganization: { action: 'organization' }, onAction: { action: 'action' }, onSound: { action: 'sound' } },
} satisfies Meta<typeof UserMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Fawry · Egypt selected, sound effects on. */
export const Default: Story = {};
/** Second organisation selected. */
export const SecondOrganization: Story = { args: { current: 1 } };
/** Sound effects off: slashed speaker icon, grey switch. */
export const SoundOff: Story = { args: { sound: false } };
