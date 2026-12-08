import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/StudyAbroadPrograms';

export default { title: 'Pages/Programs/Study Abroad Programs', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#sa/programs` — `pgProgsSa`: Program Finder button, countries as flags. */
export const Default: Story = { render: () => <P.Default /> };
