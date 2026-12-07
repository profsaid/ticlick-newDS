import type { Meta, StoryObj } from '@storybook/react';
import { PageFrame } from '@/components/templates';
import { CoreApplicationIntro } from '@/components/organisms/CoreApplicationIntro';

export default { title: 'Pages/System Setup/Core Application - Creation', parameters: { layout: 'fullscreen' } } satisfies Meta;
type Story = StoryObj;

/** `#core/creation` — `coreCreation`: title, Exchange / Study Abroad tabs and the "No core application yet" intro (the organism draws the whole frame; the status bar is hidden on wizard pages). */
export const Default: Story = {
  render: () => (
    <PageFrame route="core/creation" noStatusBar>
      <CoreApplicationIntro height="100%" />
    </PageFrame>
  ),
};
