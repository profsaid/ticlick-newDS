import type { Preview } from '@storybook/react';
import '../src/styles/index.css';

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    layout: 'padded', // centered puts small controls on half pixels (blurs the compare)
    controls: { expanded: true, matchers: { color: /(background|color)$/i, date: /Date$/i } },
    backgrounds: { default: 'white', values: [{ name: 'white', value: '#FFFFFF' }, { name: 'app', value: '#F9F8FA' }] },
    viewport: {
      viewports: {
        desktop: { name: 'Desktop 1512', styles: { width: '1512px', height: '982px' } },
        laptop: { name: 'Laptop 1280', styles: { width: '1280px', height: '800px' } },
        tablet: { name: 'Tablet 834', styles: { width: '834px', height: '1112px' } },
      },
    },
    options: { storySort: { order: ['Introduction', 'Foundations', 'Atoms', 'Molecules', 'Organisms', 'Templates', 'Pages'] } },
  },
};
export default preview;
