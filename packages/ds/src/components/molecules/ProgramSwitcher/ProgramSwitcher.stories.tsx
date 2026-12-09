import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ProgramOptionCard, ProgramDrawer, ProgramPopover, ProgramSwitcher } from './ProgramSwitcher';

const PROGRAMS = ['Travel in Turkey', 'WT USA', 'English in UK', 'Internship', 'Camp Counselor', 'Summer Work & Travel', 'Au Pair USA', 'Teach Abroad', 'Volunteer in Spain', 'Hospitality in Dubai'];
const COUNTS: Record<string, number> = { 'Travel in Turkey': 300, 'WT USA': 300, 'English in UK': 396, Internship: 400, 'Camp Counselor': 400, 'Summer Work & Travel': 400, 'Au Pair USA': 300, 'Teach Abroad': 300, 'Volunteer in Spain': 300, 'Hospitality in Dubai': 300 };

const meta = {
  title: 'Molecules/Program Switcher',
  component: ProgramSwitcher,
  args: { programs: PROGRAMS, value: 'Travel in Turkey', counts: COUNTS, onChange: () => undefined },
} satisfies Meta<typeof ProgramSwitcher>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The chip as a page shows it: click it for the popover, then the expand button for the "All Programs" drawer. */
export const Interactive: Story = {
  render: (a) => {
    const [value, setValue] = useState(a.value);
    const [def, setDef] = useState<string | null>(null);
    const [msg, setMsg] = useState('');
    return (
      <div style={{ minHeight: 420 }}>
        <ProgramSwitcher {...a} value={value} onChange={setValue} defaultProgram={def} onDefaultChange={setDef} onApplied={setMsg} />
        {msg ? <p className="mt-3 text-sm text-grey-700">{msg}</p> : null}
      </div>
    );
  },
};

/** `psCard()` — selected and not. */
export const Card: StoryObj<typeof ProgramOptionCard> = {
  render: () => (
    <div className="flex flex-col gap-2 w-[316px]">
      <ProgramOptionCard label="Travel in Turkey" selected count={300} />
      <ProgramOptionCard label="WT USA" count={300} />
      <ProgramOptionCard label="Summer Work & Travel" count={400} />
    </div>
  ),
};

/** `progSwitch()` panel, drawn in the flow. */
export const Popover: StoryObj<typeof ProgramPopover> = { render: (a) => <ProgramPopover {...a} programs={PROGRAMS} value="Travel in Turkey" counts={COUNTS} />, args: { programs: PROGRAMS, value: 'Travel in Turkey' } };
/** Search with no result. */
export const PopoverNoMatch: StoryObj<typeof ProgramPopover> = { render: () => <ProgramPopover programs={PROGRAMS} value="Travel in Turkey" counts={COUNTS} defaultQuery="zzz" />, args: { programs: PROGRAMS, value: 'Travel in Turkey' } };
/** Without row counts (a table that has no per-program numbers). */
export const PopoverNoCounts: StoryObj<typeof ProgramPopover> = { render: () => <ProgramPopover programs={PROGRAMS} value="WT USA" />, args: { programs: PROGRAMS, value: 'WT USA' } };

/** `progDrawer()` — "All Programs", with one program set as default. */
export const Drawer: StoryObj<typeof ProgramDrawer> = { render: () => <ProgramDrawer inline programs={PROGRAMS} value="Travel in Turkey" defaultProgram="WT USA" counts={COUNTS} />, args: { programs: PROGRAMS, value: 'Travel in Turkey' } };
