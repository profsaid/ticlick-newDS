// Data layer of the CRM. Screens import from '@crm/data' only.
export type { ResourceKey } from '@ticlick/mocks';
export { ApiContext, ApiError, useApi, type TiclickApi, type ResourceData } from './api';
export { createMockApi, mockModeFromUrl, type MockMode, type MockApiOptions } from './mockApi';
export { useResource, resourceKey } from './useResource';
