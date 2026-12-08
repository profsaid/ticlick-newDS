import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/SaMajors';

export default { title: 'Pages/Schools & Programs/Majors', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#sa/majors` — `pgMajors`: majors table. */
export const Default: Story = { render: () => <P.Default /> };
