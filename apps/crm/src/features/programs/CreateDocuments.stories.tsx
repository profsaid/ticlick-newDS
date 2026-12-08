import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/CreateDocuments';

export default { title: 'Pages/Programs/New Program - Documents', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#create/documents` — step 4: required documents. */
export const Default: Story = { render: () => <P.Default /> };
