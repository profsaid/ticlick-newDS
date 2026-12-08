import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/SaDocuments';

export default { title: 'Pages/Study Abroad/Documents', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#sa/documents` — `pgSaDocs`: document totals card, then the per-student document table. */
export const Default: Story = { render: () => <P.Default /> };
