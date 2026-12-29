import type { Meta, StoryObj } from '@storybook/react';
import { PhoneLock } from './PhoneLock';

const meta: Meta<typeof PhoneLock> = { title: 'Molecules/PhoneLock', component: PhoneLock };
export default meta;
export const Push: StoryObj<typeof PhoneLock> = { args: { app: 'Levntura', title: 'Document needed', children: 'Please upload your Passport to continue your application.' } };
