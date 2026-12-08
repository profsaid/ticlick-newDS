import type { Meta, StoryObj } from '@storybook/react';
import { Icon } from '@/components/atoms/Icon';
import {
  APPLICATION_STATUS_TONES, FOLLOW_UP_TONES, LABEL_SWATCHES, LabelTag, ParticipantStatus, PRIORITY_TONES, STATUS_TONES,
  TAG_SIZES, TAG_TONES, Tag, type TagTone,
} from './Tag';

const meta = {
  title: 'Atoms/Tag',
  component: Tag,
  args: { tone: 'primary', size: 'md', children: 'Enrolled' },
  argTypes: {
    tone: { control: 'select', options: Object.keys(TAG_TONES) },
    size: { control: 'inline-radio', options: Object.keys(TAG_SIZES) },
  },
} satisfies Meta<typeof Tag>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Tones: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      {(Object.keys(TAG_TONES) as TagTone[]).map((t) => <Tag key={t} tone={t}>{t}</Tag>)}
    </div>
  ),
};
export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      {(['xs', 'sm', 'md', 'lg'] as const).map((s) => <Tag key={s} size={s} tone="primary">{s}</Tag>)}
    </div>
  ),
};
export const WithIcon: Story = {
  render: () => (
    <Tag tone="green-dark" size="sm" className="gap-1"><Icon name="v:tickCircle" size={12} />Verified</Tag>
  ),
  name: 'With icon',
};
export const Truncated: Story = {
  render: () => <Tag tone="secondary" size="sm" className="max-w-[130px] truncate">A very long label that is cut</Tag>,
};
const group = (m: Record<string, TagTone>) => (
  <div className="flex flex-wrap gap-2">{Object.entries(m).map(([k, t]) => <Tag key={k} tone={t}>{k}</Tag>)}</div>
);
export const Status: Story = { render: () => group(STATUS_TONES), name: 'Status palette' };
export const Priority: Story = { render: () => group(PRIORITY_TONES), name: 'Priority palette' };
export const FollowUp: Story = { render: () => group(FOLLOW_UP_TONES), name: 'Follow-up palette' };
export const ApplicationStatus: Story = { render: () => group(APPLICATION_STATUS_TONES), name: 'Application status palette' };

export const Label: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <LabelTag label="Design" tone="pink" /><LabelTag label="VIP" tone="teal" /><LabelTag label="Urgent" tone="red" />
      <LabelTag label="Scholarship" tone="blue" /><LabelTag label="Returning" tone="primary" /><LabelTag label="Docs missing" tone="yellow" />
    </div>
  ),
  name: 'Label (fc-pill)',
};
export const LabelCustomColour: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">{LABEL_SWATCHES.map((_, i) => <LabelTag key={i} label={`Label ${i + 1}`} swatch={i} />)}</div>
  ),
  name: 'Label · admin colours',
};
export const LabelShrink: Story = {
  render: () => <LabelTag label="Student with a very long label name" tone="grey" shrink tip="Student with a very long label name" />,
  name: 'Label · truncated',
};
export const Participant: Story = {
  render: () => (
    <div className="flex items-center gap-2"><span className="text-sm text-grey-900">#PAX-1042</span><ParticipantStatus status="On hold" /><ParticipantStatus status="Withdrawal" danger /></div>
  ),
  name: 'Participant status (pstat)',
};
