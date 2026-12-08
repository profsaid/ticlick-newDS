import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/SaSchools';

export default { title: 'Pages/Schools & Programs/Schools', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#sa/schools` — `pgSchools`: Schools / Majors tabs, school table. */
export const Default: Story = { render: () => <P.Default /> };
