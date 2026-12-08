import type { Meta, StoryObj } from '@storybook/react';
import { withApp, withUnseededApp } from '@crm/app/storybook';
import * as P from './pages/ProgramFinder';
import type { SaPreset } from './finder/SaGate';
import { getSaApp } from './finder/store';

export default { title: 'Pages/Study Abroad/Program Finder', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

const state = (preset: SaPreset): Story => ({ render: () => <P.Default preset={preset} /> });

/** `#sa/finder` — Program Finder (`pgFrame`): search bar, filter panel, 380 programs at 100 institutions. */
export const Default: Story = state(() => undefined);
/** Free-text search typed and submitted; cards say what the text matched when it is not in the name. */
export const WithQuery: Story = state((a) => a.finder({ q: 'germany' }));
/** A student chosen: the student bar, details pre-filled from the profile, fit chip on every card, sorted by fit. */
export const StudentSelected: Story = state((a) => a.finder({ lead: 'saeed' }));
/** Filters applied: the Sep 2027 intake and the IELTS 6.5 bucket. Active-filter chips under the heading. */
export const FiltersApplied: Story = state((a) => a.finder({ intakes: ['Sep 2027'], eng: ['IELTS 6.5'] }));
/** Include non-partner schools: the whole database is searched and cards of schools outside the catalog say "Not in your catalog". */
export const NonPartnerIncluded: Story = state((a) => a.finder({ nonPartner: true }));
/** Nothing matches the search. */
export const NoMatch: Story = state((a) => a.finder({ q: 'zzzz' }));
/** No school in the agency catalog yet. */
export const EmptyCatalog: Story = state((a) => a.removeSchools(Object.keys(getSaApp().catalog)));
/** Programs picked for a proposal: the dark tray at the bottom. */
export const ProposalTray: Story = state((a) => { a.add('tum-msc-mechanical-engineering'); a.add('imp-msc-computer-science'); });
/** Ask Tia open: the conversation panel on the right. */
export const AskTia: Story = state((a) => a.tia(true));
/** Resources are still loading. */
export const Loading: Story = { decorators: [withUnseededApp('slow')], render: () => <P.Default /> };
/** Resources failed to load. */
export const LoadFailed: Story = { decorators: [withUnseededApp('error')], render: () => <P.Default /> };
