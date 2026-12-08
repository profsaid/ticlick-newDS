import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { TiaComposer } from './AskTiaComposer';

const meta = { title: 'Organisms/AskTia/Composer', component: TiaComposer, parameters: { layout: 'centered' } } satisfies Meta<typeof TiaComposer>;
export default meta;
type Story = StoryObj;
const CMDS = ['Summary for today', 'Show qualified leads', 'Overdue follow-ups', 'Add Lead', 'Add Task', 'Add Invoice'];
const Box = (p: Partial<React.ComponentProps<typeof TiaComposer>> & { start?: string }) => {
  const [v, setV] = useState(p.start ?? '');
  return <div style={{ width: 396, position: 'relative', paddingTop: p.start?.startsWith('/') ? 260 : 0 }} className="tia"><TiaComposer hints={['Ask TIA anything…', 'Summary for today…', 'Show qualified leads…']} commands={CMDS} {...p} value={v} onChange={setV} onSend={() => setV('')} /></div>;
};

/** Idle: rotating placeholder lines; focus draws the Tia-light border and the hint row. */
export const Idle: Story = { render: () => <Box /> };
/** Text typed: the mic morphs into the send button. Enter sends, Shift+Enter breaks the line, the box grows to 5 lines. */
export const Typed: Story = { render: () => <Box start="Show me the Qualified leads from this week and who they are assigned to" /> };
/** While Tia works: spinning stop button and the faster border light. */
export const Busy: Story = { render: () => <Box busy start="" /> };
/** Dictation: the waveform and the pressed mic. */
export const Dictating: Story = { render: () => <Box recording start="Show qualified" /> };
/** "/" opens the command menu; typing filters it and marks the match. Arrow keys move, Enter / Tab pick, Esc closes. */
export const SlashMenu: Story = {
  render: () => <Box start="/" />,
  play: async ({ canvasElement }) => { (canvasElement.querySelector('textarea') as HTMLTextAreaElement)?.focus(); },
};
export const SlashFiltered: Story = { render: () => <Box start="/ov" />, play: SlashMenu.play };
export const SlashNoMatch: Story = { render: () => <Box start="/zzz" />, play: SlashMenu.play };
