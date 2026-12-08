import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/SaCreateSchools';

export default { title: 'Pages/Study Abroad/New Program - Schools', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#sa/create/schools` — step 2 of the new Study Abroad program wizard. */
export const Default: Story = { render: () => <P.Default /> };
