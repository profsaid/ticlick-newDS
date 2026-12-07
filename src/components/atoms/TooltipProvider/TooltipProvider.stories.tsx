import type { Meta, StoryObj } from '@storybook/react';
import { TooltipProvider } from './TooltipProvider';
import { IconButton } from '@/components/atoms/IconButton';

const meta = {
  title: 'Atoms/TooltipProvider',
  component: TooltipProvider,
  args: { delay: 350 },
  argTypes: { delay: { control: 'number' } },
} satisfies Meta<typeof TooltipProvider>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Shows the bubble without a mouse: the story hovers its first target after mount (the global handler listens to `mouseover`). These stories use `delay: 0` so the bubble is already there when the story is read; the prototype's value is 350 ms. */
const hoverFirst = (selector: string): Story['play'] => async ({ canvasElement }) => {
  const el = canvasElement.querySelector(selector);
  // The provider attaches its listeners after its first render: hover again until the bubble is on.
  for (let i = 0; i < 80 && !document.querySelector('.ttip.on'); i++) {
    el?.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 25));
  }
};

/** Element with `data-tip`: hover (350 ms) or focus shows the text. */
export const DataTip: Story = {
  args: { delay: 0 },
  play: hoverFirst('[data-tip]'),
  render: (args) => (
    <TooltipProvider {...args}>
      <button className="btn btn-w h-10 px-4" data-tip={'Saved with the lead\nShown on hover or focus'}>Hover me</button>
    </TooltipProvider>
  ),
};

/** Icon-only button: the tooltip is its aria-label. */
export const IconOnlyButton: Story = {
  args: { delay: 0 },
  play: hoverFirst('button'),
  render: (args) => (
    <TooltipProvider {...args}>
      <IconButton size="32" icon="v:trash" iconSize={16} aria-label="Delete task" />
    </TooltipProvider>
  ),
};

/** Truncated text: the full value shows only when the text is cut. */
export const TruncatedValue: Story = {
  args: { delay: 0 },
  play: hoverFirst('.truncate'),
  render: (args) => (
    <TooltipProvider {...args}>
      <div style={{ width: 140 }}>
        <div className="truncate text-sm text-grey-1000">Bachelor of Science in Computer Science and Engineering</div>
        <div className="truncate text-sm text-grey-1000 mt-2">Short value</div>
      </div>
    </TooltipProvider>
  ),
};
