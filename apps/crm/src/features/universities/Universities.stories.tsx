import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/Universities';

export default { title: 'Pages/Admin/Local Universities', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#universities` — `pgUniversities`: eight sample universities, Export + Add University. */
export const Default: Story = { render: () => <P.Default /> };
