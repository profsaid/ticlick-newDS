import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/BrandTheme';

export default { title: 'Pages/Settings/Brand Theme', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#brand-theme` — `pgBrand`: not designed yet (the prototype's own placeholder). */
export const Default: Story = { render: () => <P.Default /> };
