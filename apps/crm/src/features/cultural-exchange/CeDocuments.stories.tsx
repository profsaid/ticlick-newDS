import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/CeDocuments';

export default { title: 'Pages/Cultural Exchange/Documents', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#documents` — `pgCeDocs`: document status icons per participant. */
export const Default: Story = { render: () => <P.Default /> };
