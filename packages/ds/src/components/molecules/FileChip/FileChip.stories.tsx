import type { Meta, StoryObj } from '@storybook/react';
import { FileChip } from './FileChip';

const meta: Meta<typeof FileChip> = { title: 'Molecules/FileChip', component: FileChip };
export default meta;
export const Empty: StoryObj<typeof FileChip> = { args: {} };
export const Attached: StoryObj<typeof FileChip> = { args: { name: 'agreement.pdf' } };
