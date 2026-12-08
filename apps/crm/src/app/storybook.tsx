import { useState } from 'react';
import type { Decorator } from '@storybook/react';
import { RESOURCES, RESOURCE_KEYS } from '@ticlick/mocks';
import { createMockApi, resourceKey } from '@crm/data';
import { AppProviders, newQueryClient } from './providers';
import { SAMPLE_SESSION } from './session';

/** A query client that already holds every sample resource, so a story's first frame shows the data (no loading flash in the compare screenshots). */
function seededClient() {
  const qc = newQueryClient();
  RESOURCE_KEYS.forEach((k) => qc.setQueryData(resourceKey(k), RESOURCES[k]));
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
