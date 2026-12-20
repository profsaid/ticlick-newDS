import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/Settings';

export default { title: 'Pages/Settings/Settings', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#settings` — `pgSettings`, Organization Info tab. */
export const OrganizationInfo: Story = { render: () => <P.OrganizationInfo /> };
/** Integration tab. */
export const Integration_: Story = { name: 'Integration', render: () => <P.Integration_ /> };
/** Brand Theme tab (link to `#brand-theme`). */
export const BrandThemeTab: Story = { name: 'Brand Theme', render: () => <P.BrandThemeTab /> };
/** A section that is not designed yet (Preferences). */
export const NotDesigned: Story = { render: () => <P.NotDesigned /> };
/** Bank Info tab: bank accounts and E-Wallets (`?bank=empty|error|view|noaccess|full` shows the other states). */
export const BankInfo: Story = { render: () => <P.BankInfo /> };
