import type { Meta, StoryObj } from '@storybook/react';
import { MessagePage } from '@/components/templates/MessagePage';

export default { title: 'Pages/Study Abroad/Embedded App', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;

const Soon = ({ route, what }: { route: string; what: string }) => (
  <MessagePage route={route} layout="centered">
    <h1 className="text-xl font-semibold text-grey-1000">{what}</h1>
    <p className="text-sm text-grey-600 max-w-sm">This page is the embedded Study Abroad app (<code>pgFrame</code>). It is built from the Study Abroad components of batch 10 and will be added when they land.</p>
  </MessagePage>
);

/** `#sa/finder` — Program Finder (`pgFrame`). Placeholder until batch 10. */
export const ProgramFinder: Story = { render: () => <Soon route="sa/finder" what="Program Finder" /> };
/** `#sa/catalog` — Catalog Setup (`pgFrame`). Placeholder until batch 10. */
export const CatalogSetup: Story = { render: () => <Soon route="sa/catalog" what="Catalog Setup" /> };
