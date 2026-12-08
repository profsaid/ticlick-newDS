import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/CoreApplication';

export default { title: 'Pages/System Setup/Core Application - Application', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#core/application` — step 2 of the Exchange core application: no sections yet. */
export const Default: Story = { render: () => <P.Default /> };
