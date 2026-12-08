import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/CreateInfo';

export default { title: 'Pages/Programs/New Program - Info', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#create/info` — step 1 of the new Exchange program wizard (empty form). */
export const Default: Story = { render: () => <P.Default /> };
