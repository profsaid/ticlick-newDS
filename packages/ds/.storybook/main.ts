import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)', '../../../apps/crm/src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-essentials', '@storybook/addon-a11y', '@storybook/addon-interactions'],
  framework: { name: '@storybook/react-vite', options: {} },
  docs: { autodocs: 'tag' },
  core: { disableTelemetry: true },
  // Page stories live with their feature in apps/crm (`@crm/…`); the library itself stays `@/…`.
  viteFinal: async (cfg) => {
    const crm = { find: /^@crm\//, replacement: decodeURIComponent(new URL('../../../apps/crm/src/', import.meta.url).pathname) };
    const a = cfg.resolve?.alias ?? {};
    const alias = Array.isArray(a) ? [...a, crm] : [...Object.entries(a).map(([find, replacement]) => ({ find, replacement: replacement as string })), crm];
    return { ...cfg, resolve: { ...cfg.resolve, alias } };
  },
};
export default config;
