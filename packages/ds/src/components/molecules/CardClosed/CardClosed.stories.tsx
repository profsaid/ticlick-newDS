import type { Meta, StoryObj } from '@storybook/react';
import { Icon } from '@/components/atoms/Icon';
import { CardClosed } from './CardClosed';

const meta: Meta<typeof CardClosed> = { title: 'Molecules/CardClosed', component: CardClosed };
export default meta;
export const Rule: StoryObj<typeof CardClosed> = { args: { aria: 'Edit rule Agreement', name: 'Agreement', placeholder: 'Untitled rule', required: true, subs: ['Sign the agreement before the deadline'], typeLabel: 'True/False', typeIcon: <Icon name="vx:tick-square" size={18} /> } };
export const Untitled: StoryObj<typeof CardClosed> = { args: { aria: 'Edit document Untitled document', name: '', placeholder: 'Untitled document', typeLabel: 'Image', typeIcon: <Icon name="vx:gallery" size={18} /> } };
