import type { Meta, StoryObj } from '@storybook/react';
import { RecognitionTag } from './RecognitionTag';

const meta = {
  title: 'Study Abroad/RecognitionTag',
  component: RecognitionTag,
  args: { recognised: true },
} satisfies Meta<typeof RecognitionTag>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Recognised: Story = {};
export const NotRecognised: Story = { name: 'Not recognised (nothing drawn)', args: { recognised: false } };
