import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/ExchangePrograms';

export default { title: 'Pages/Programs/Exchange Programs', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#programs` — `pgProgsEx`: 40 programs, 25 per page. */
export const Default: Story = { render: () => <P.Default /> };
