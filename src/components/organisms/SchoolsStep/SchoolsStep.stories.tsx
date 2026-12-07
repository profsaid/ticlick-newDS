import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { SchoolsStep } from './SchoolsStep';
import { SCHOOLS, SCHOOL_COUNTRIES } from './schoolsFixture';

const meta = {
  title: 'Organisms/SchoolsStep',
  component: SchoolsStep,
  parameters: { layout: 'padded' },
  decorators: [(S) => <div className="bg-app-bg" style={{ width: 1248 }}><S /></div>],
  args: { countries: SCHOOL_COUNTRIES, schools: SCHOOLS, country: 'DE', picked: ['tum', 'rwth'], query: '' },
  argTypes: { onCountry: { action: 'country' }, onPick: { action: 'pick' }, onPickAll: { action: 'pick all' }, onClear: { action: 'clear' }, onQuery: { action: 'query' }, onFilter: { action: 'filter' } },
} satisfies Meta<typeof SchoolsStep>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Germany, two schools chosen (prototype default). */
export const Default: Story = {};
/** Another country, nothing chosen. */
export const NoneSelected: Story = { args: { country: 'UK', picked: [] } };
/** Search without a match. */
export const NoMatch: Story = { args: { query: 'zzz' } };
/** Wired. */
export const Interactive: Story = {
  render: (a) => {
    const [country, setCountry] = useState('DE');
    const [picked, setPicked] = useState<string[]>(['tum', 'rwth']);
    const [query, setQuery] = useState('');
    const list = SCHOOLS.filter((s) => s[2] === country).map((s) => s[0]);
    return (
      <SchoolsStep {...a} country={country} picked={picked} query={query} onCountry={(c) => { setCountry(c); setQuery(''); }} onQuery={setQuery}
        onPick={(id, on) => setPicked(on ? [...picked, id] : picked.filter((x) => x !== id))}
        onPickAll={(on) => setPicked(on ? [...new Set([...picked, ...list])] : picked.filter((x) => !list.includes(x)))}
        onClear={() => setPicked(picked.filter((x) => !list.includes(x)))} />
    );
  },
};
