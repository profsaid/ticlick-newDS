import type { Meta, StoryObj } from '@storybook/react';
import { useEffect, useState } from 'react';
import { createPlacementEngine } from './engine';
import type { PlacementEngine, PlacementEnv, PlacementValues } from './types';

const noop = () => {};
const env: PlacementEnv = {
  HOSTS: ['Cedar Point', 'Six Flags'],
  SPON: ['CIEE', 'InterExchange'],
  HOSTX: {}, SPX: {},
  PL_LIST: [],
  programs: () => ['Summer Work & Travel', 'Internship'],
  owners: () => ['Sara Ali'],
  countries: ['United States'],
  added: () => [],
  leads: () => [],
  participants: () => [],
  participantFields: () => [],
  wantKind: () => '',
  today: () => '2026-12-07',
  fmtD: (iso) => iso,
  toast: noop,
  hint: noop,
  undoToast: noop,
  sfx: noop,
  loadPdf: () => Promise.reject(new Error('lib')),
  chatOpen: () => false,
  changed: noop,
  confirm: noop,
  save: noop,
};
const SAMPLE: PlacementValues = { prog: 'Summer Work & Travel', host: 'Six Flags', ptype: 'Seasonal', pos: 'Ride Host', desc: 'Run the ride.', open: '2', start: '2027-06-01', end: '2027-09-10', hrs: '40', wage: '15', wper: 'Hourly', spon: 'CIEE' };

/** The engine draws its drawer into its own host on `document.body`, so a story only opens it. */
function Demo({ label, run }: { label: string; run: (engine: PlacementEngine) => void }) {
  const [engine] = useState(() => createPlacementEngine(env));
  useEffect(() => () => engine.close(), [engine]);
  return <button type="button" className="btn btn-w h-10 px-4" onClick={() => run(engine)}>{label}</button>;
}

const meta = { title: 'Organisms/PlacementReview', component: Demo, parameters: { layout: 'centered' } } satisfies Meta<typeof Demo>;
export default meta;
type Story = StoryObj<typeof meta>;

export const AddPlacement: Story = { args: { label: 'Add Placement', run: (engine) => engine.plForm() } };
export const EditPlacement: Story = { args: { label: 'Edit Placement', run: (engine) => engine.plEdit({ id: 'demo', v: { ...SAMPLE } }) } };
