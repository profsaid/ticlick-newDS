import type { Meta, StoryObj } from '@storybook/react';
import { DocumentRequestDialog } from './DocumentRequestDialog';

const meta = {
  title: 'Organisms/DocumentRequestDialog',
  component: DocumentRequestDialog,
  args: { variant: 'request', participant: 'Omar Khaled', program: 'Travel in Turkey', inline: true, inlineHeight: 460 },
  argTypes: {
    variant: { control: 'select', options: ['request', 'add'] },
    kind: { control: 'select', options: ['req', 'prov'] },
    participant: { control: 'text' },
    program: { control: 'text' },
    name: { control: 'text' },
    error: { control: 'text' },
    notify: { control: 'boolean' },
    inline: { control: 'boolean' },
    onSubmit: { control: false },
    onClose: { control: false },
  },
} satisfies Meta<typeof DocumentRequestDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

/** "Request a document from Omar": one participant is asked for an extra document; the notify tick is on. */
export const Request: Story = {};
/** A name typed, notify off. */
export const RequestFilled: Story = { args: { name: 'Birth certificate', notify: false } };
/** Request pressed without a name. */
export const RequestNameError: Story = { args: { error: 'Enter a document name' } };
/** "Add document" · Required from student. */
export const AddRequired: Story = { args: { variant: 'add', kind: 'req' } };
/** "Add document" · Provided to student: the admin uploads it for each student. */
export const AddProvided: Story = { args: { variant: 'add', kind: 'prov', name: 'Flight ticket' } };
/** The name already exists in the program. */
export const AddDuplicateError: Story = { args: { variant: 'add', name: 'Passport', error: 'This document already exists' } };
