import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/CoreCreation';

export default { title: 'Pages/System Setup/Core Application - Creation', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#core/creation` — `coreCreation`: title, Exchange / Study Abroad tabs and the "No core application yet" intro (the organism draws the whole frame; the status bar is hidden on wizard pages). */
export const Default: Story = { render: () => <P.Default /> };
