import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/MyProfile';

export default { title: 'Pages/Settings/My Profile', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#my-profile` — account menu › My Profile: Bank Info tab with bank accounts and E-Wallets (`?bank=empty|error|view|noaccess|full` shows the other states). */
export const Default: Story = { render: () => <P.Default /> };
