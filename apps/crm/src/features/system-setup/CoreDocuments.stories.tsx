import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/CoreDocuments';

export default { title: 'Pages/System Setup/Core Application - Documents', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#core/documents` — step 3 of the Exchange core application: no documents yet, Publish. */
export const Default: Story = { render: () => <P.Default /> };
