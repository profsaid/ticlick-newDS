import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/NotFound';

export default { title: 'Pages/System/Not Found', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#notfound` (any unknown hash) — `pgNotFound`. */
export const Default: Story = { render: () => <P.Default /> };
