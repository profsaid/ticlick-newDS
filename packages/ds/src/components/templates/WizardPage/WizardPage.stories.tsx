import type { Meta, StoryObj } from '@storybook/react';
import { WizardPage } from './WizardPage';
import { WizardStepper, WizardPrevious, WizardNext } from '@/components/organisms/WizardFrame';
import { Card } from '@/components/molecules/Card';

const meta: Meta<typeof WizardPage> = { title: 'Templates/WizardPage', component: WizardPage, parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj<typeof WizardPage>;

const STEPS = ['Program Info', 'Stages', 'Application', 'Documents'];
const Body = <div className="p-6"><Card className="!rounded-xl p-6 text-sm text-grey-600">Step body (form, stages list, application builder …).</Card></div>;
const wizard = (current: number) => ({ title: 'New Exchange Program', onBack: () => undefined, steps: <WizardStepper steps={STEPS} current={current} done={STEPS.slice(0, current).map((_, i) => i)} />, footer: <><WizardPrevious label={current ? 'Previous' : 'Cancel'} /><WizardNext /></> });

/** The status bar is hidden; header, step bar, scrolling body and footer fill the area. */
export const FirstStep: Story = { render: () => <WizardPage route="create/info" wizard={wizard(0)}>{Body}</WizardPage> };
/** A later step: earlier steps are marked done. */
export const LaterStep: Story = { render: () => <WizardPage route="create/stages" wizard={wizard(2)}>{Body}</WizardPage> };
/** Side menu collapsed. */
export const SidebarCollapsed: Story = { render: () => <WizardPage route="create/info" menuCollapsed wizard={wizard(0)}>{Body}</WizardPage> };
