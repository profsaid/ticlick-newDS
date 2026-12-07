import type { Meta, StoryObj } from '@storybook/react';
import { SavedViewRow } from './SavedViewRow';

const meta = {
  title: 'Molecules/SavedViewRow',
  component: SavedViewRow,
  decorators: [(S) => <div style={{ width: 324 }}><S /></div>],
  args: { name: 'Facebook leads', kind: 'own' },
  argTypes: { kind: { control: 'select', options: ['system', 'own'] }, current: { control: 'boolean' }, pinned: { control: 'boolean' }, shared: { control: 'boolean' }, menuOpen: { control: 'boolean' }, renaming: { control: 'boolean' }, onSelect: { action: 'select' }, onPin: { action: 'pin' }, onMore: { action: 'more' }, onEdit: { action: 'edit' }, onDelete: { action: 'delete' } },
} satisfies Meta<typeof SavedViewRow>;
export default meta;
type Story = StoryObj<typeof meta>;

/** View saved by the user. */
export const Own: Story = {};
/** The view in use. */
export const OwnCurrent: Story = { args: { current: true } };
/** Default view: opens first. */
export const OwnDefault: Story = { args: { pinned: true } };
/** Shared with the team. */
export const OwnShared: Story = { args: { shared: true } };
/** More menu open. */
export const OwnMenuOpen: Story = { args: { menuOpen: true }, parameters: { layout: 'padded' }, decorators: [(S) => <div style={{ width: 324, height: 120 }}><S /></div>] };
/** Being renamed. */
export const Renaming: Story = { args: { renaming: true } };
/** Built-in view, not default. */
export const System: Story = { args: { kind: 'system', name: 'Facebook' } };
/** Built-in view set as default. */
export const SystemDefault: Story = { args: { kind: 'system', name: 'Facebook', pinned: true } };
/** Built-in view in use. */
export const SystemCurrent: Story = { args: { kind: 'system', name: 'Facebook', current: true } };
