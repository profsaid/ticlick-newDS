import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/CePlacements';

export default { title: 'Pages/Cultural Exchange/Placements', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#placements` — `pgCePlace`: 24 columns, placement state per participant. */
export const Default: Story = { render: () => <P.Default /> };
