import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { DescriptionPopover } from './DescriptionPopover';

const meta: Meta<typeof DescriptionPopover> = { title: 'Molecules/DescriptionPopover', component: DescriptionPopover };
export default meta;
const Demo = () => {
  const [a, setA] = useState<HTMLElement | null>(null);
  return <div className="p-4 min-h-[320px] flex justify-end"><button type="button" className="btn btn-w h-10 px-4" onClick={(e) => setA(e.currentTarget)}>Rule description</button>{a ? <DescriptionPopover anchor={a} onSave={() => setA(null)} onClose={() => setA(null)} /> : null}</div>;
};
export const Open: StoryObj = { render: () => <Demo /> };
