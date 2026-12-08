import type { Meta, StoryObj } from '@storybook/react';
import { withApp } from '@crm/app/storybook';
import * as P from './pages/StudyAbroadApp';

export default { title: 'Pages/Study Abroad/Embedded App', parameters: { layout: 'fullscreen' }, decorators: [withApp] } satisfies Meta;
type Story = StoryObj;

/** `#sa/finder` — Program Finder (`pgFrame`). Placeholder until batch 10. */
export const ProgramFinder: Story = { render: () => <P.ProgramFinder /> };
/** `#sa/catalog` — Catalog Setup (`pgFrame`). Placeholder until batch 10. */
export const CatalogSetup: Story = { render: () => <P.CatalogSetup /> };
