import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/KnowledgeCenter';

export default { title: 'Pages/Help/Knowledge Center', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#knowledge-center` — `pgKnowledge`: search card and six articles. */
export const Default: Story = { render: () => <P.Default /> };
