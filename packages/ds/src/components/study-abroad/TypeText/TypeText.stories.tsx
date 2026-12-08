import type { Meta, StoryObj } from '@storybook/react';
import { TypeText } from './TypeText';

const meta = {
  title: 'Study Abroad/TypeText',
  component: TypeText,
  args: { text: 'I’m here to find the best program for you', speed: 32, caret: true },
  argTypes: { speed: { control: { type: 'number', min: 5, max: 120 } }, caret: { control: 'boolean' } },
} satisfies Meta<typeof TypeText>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Greeting of the Tia panel typed out (32 characters per second, with the caret). */
export const Greeting: Story = {};
/** Tia's reply speed (45 characters per second), no caret. */
export const Reply: Story = { args: { text: 'Please pick one of these answers.', speed: 45, caret: false } };
