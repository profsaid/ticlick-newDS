import { useState } from 'react';
import type { Decorator } from '@storybook/react';
import { RESOURCES } from '@ticlick/mocks';
import leads from '@ticlick/mocks/data/leads.json';
import { createMockApi, resourceKey } from '@crm/data';
import { AppProviders, newQueryClient } from './providers';
import { SAMPLE_SESSION } from './session';

/** A query client that already holds every sample resource, so a story's first frame shows the data (no loading flash in the compare screenshots). */
function seededClient() {
  const qc = newQueryClient();
  (Object.keys(RESOURCES) as Array<keyof typeof RESOURCES>).forEach((k) => qc.setQueryData(resourceKey(k), RESOURCES[k]));
  qc.setQueryData(resourceKey('leads'), leads); // lazy in the app, seeded here so the first frame has rows
  qc.setDefaultOptions({ queries: { staleTime: Infinity } });
  return qc;
}

/** Storybook decorator for page stories: the app's providers with the sample data already loaded. */
export const withApp: Decorator = (Story) => {
  const [qc] = useState(seededClient);
  return (
    <AppProviders queryClient={qc} api={createMockApi({ latency: 0 })} session={SAMPLE_SESSION} flags={{}}>
      <Story />
    </AppProviders>
  );
};

/** Decorator for loading / error states: the data layer is `slow` (never answers) or `error`, and nothing is seeded in the query cache. */
export const withUnseededApp = (mode: 'slow' | 'error'): Decorator => (Story) => (
  <AppProviders queryClient={newQueryClient()} api={createMockApi({ mode, latency: mode === 'slow' ? 60_000 : 0 })} session={SAMPLE_SESSION} flags={{}}>
    <Story />
  </AppProviders>
);
