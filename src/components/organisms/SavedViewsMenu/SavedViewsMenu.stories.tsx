import type { Meta, StoryObj } from '@storybook/react';
import { SavedViewsMenu, SavedViewsButton, SavedViewEditDrawer } from './SavedViewsMenu';
import { FIELDS } from '../FilterPanel/samples';

const meta = { title: 'Organisms/SavedViewsMenu', component: SavedViewsMenu, parameters: { layout: 'padded' }, decorators: [(S) => <div style={{ width: 360 }}><S /></div>] } satisfies Meta<typeof SavedViewsMenu>;
export default meta;
type Story = StoryObj<typeof meta>;
const sys = [{ label: 'Website', value: 'Website' }, { label: 'Social Media', value: 'Social Media' }, { label: 'Booths', value: 'Booths' }];
const views = [{ id: 'a', name: 'Hot leads', pinned: true }, { id: 'b', name: 'My follow-ups' }, { id: 'c', name: 'Team pipeline', shared: true }];
export const SystemAndOwn: Story = { args: { systemViews: sys, views, currentViewId: 'b', defaultSystem: 'Website' } };
/** As the prototype's Leads page opens it: the three system views and no saved views yet. */
export const LeadsNoSavedViews: Story = { args: { systemViews: sys, views: [] } };
export const SystemOnly: Story = { args: { systemViews: sys, currentSystem: 'Booths' } };
export const RowMenuOpen: Story = { args: { systemViews: sys, views, menuViewId: 'b' } };
export const Renaming: Story = { args: { systemViews: sys, views, renamingId: 'b' } };
export const NoMatches: Story = { args: { systemViews: sys, views, defaultQuery: 'zzz' } };
export const SaveForm: Story = { args: { systemViews: sys, views, saving: true } };
export const SaveFormError: Story = { args: { systemViews: sys, views, saving: true, form: { error: 'Enter a view name', privacyOpen: true } } };
const row = (s: object) => ({ render: () => <SavedViewsButton {...s} /> });
export const ButtonDefault: Story = { ...row({}), parameters: { layout: 'padded' } };
export const ButtonCurrentView: Story = row({ viewName: 'Hot leads' });
export const ButtonDirty: Story = row({ viewName: 'Hot leads', dirty: true });
export const ButtonFiltersOnly: Story = row({ filtersOn: true });
export const EditDrawer: Story = { render: () => <div style={{ width: 640 }}><SavedViewEditDrawer name="Hot leads" pinned inline filter={{ fields: FIELDS }} /></div> };
export const EditDrawerDiscard: Story = { render: () => <div style={{ width: 640 }}><SavedViewEditDrawer name="Hot leads" privacy="Public" inline askDiscard filter={{ fields: FIELDS }} /></div> };
