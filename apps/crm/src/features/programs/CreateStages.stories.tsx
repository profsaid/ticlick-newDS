import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/CreateStages';

export default { title: 'Pages/Programs/New Program - Stages', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#create/stages` — step 2: stages and rules. */
export const Default: Story = { render: () => <P.Default /> };
