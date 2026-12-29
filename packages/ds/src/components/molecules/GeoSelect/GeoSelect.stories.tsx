import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { GeoSelect, type CitySel } from './GeoSelect';

const meta: Meta<typeof GeoSelect> = { title: 'Molecules/GeoSelect', component: GeoSelect };
export default meta;

const Demo = ({ start = [] }: { start?: string[] }) => {
  const [c, setC] = useState<string[]>(start);
  const [s, setS] = useState<CitySel[]>([]);
  const on = (countries: string[], cities: CitySel[]) => { setC(countries); setS(cities); };
  return <div className="grid grid-cols-2 gap-4 max-w-[720px] p-4"><div><GeoSelect kind="country" countries={c} citySel={s} onChange={on} /></div><div><GeoSelect kind="city" countries={c} citySel={s} onChange={on} /></div></div>;
};
export const Empty: StoryObj = { render: () => <Demo /> };
export const Picked: StoryObj = { render: () => <Demo start={['Egypt', 'Turkey']} /> };
