import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/CreateApplication';

export default { title: 'Pages/Programs/New Program - Application', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#create/application` — step 3: application sections and questions. */
export const Default: Story = { render: () => <P.Default /> };
