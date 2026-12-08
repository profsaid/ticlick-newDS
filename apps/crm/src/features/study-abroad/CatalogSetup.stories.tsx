import type { Meta, StoryObj } from '@storybook/react';
import { withApp, withUnseededApp } from '@crm/app/storybook';
import * as P from './pages/CatalogSetup';
import { getSaApp } from './finder/store';

export default { title: 'Pages/Study Abroad/Catalog Setup', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;


/** `#sa/catalog` — Catalog Setup (`pgFrame`): the schools the agency works with, with filters, sort, bulk visibility and remove. */
export const Default: Story = { render: () => <P.Default preset={() => undefined} /> };
/** No school in the catalog yet: set it up from the Ticlick database, upload a partners list, or load the sample. */
export const Empty: Story = { render: () => <P.Default preset={(a) => a.removeSchools(Object.keys(getSaApp().catalog))} /> };
/** Resources are still loading. */
export const Loading: Story = { decorators: [withUnseededApp('slow')], render: () => <P.Default /> };
/** Resources failed to load. */
export const LoadFailed: Story = { decorators: [withUnseededApp('error')], render: () => <P.Default /> };
