import type { Meta, StoryObj } from '@storybook/react';
import { Pager } from './Pager';

const meta = {
  title: 'Molecules/Pager',
  component: Pager,
  decorators: [(S) => <div style={{ width: 1100 }}><S /></div>],
  args: { total: 500 },
  argTypes: { total: { control: 'number' }, page: { control: 'number' }, pageSize: { control: 'number' }, goTo: { control: 'boolean' }, onPageChange: { action: 'pageChange' }, onPageSizeChange: { action: 'pageSizeChange' } },
} satisfies Meta<typeof Pager>;
export default meta;
type Story = StoryObj<typeof meta>;

/** First page: "‹" disabled. 500 rows, 25 per page. */
export const FirstPage: Story = { args: { page: 1, pageSize: 25 } };
/** Middle page: ellipsis on both sides of the current page. */
export const MiddlePage: Story = { args: { page: 10, pageSize: 25 } };
/** Last page: "›" disabled. */
export const LastPage: Story = { args: { page: 20, pageSize: 25 } };
/** Page 2 of 4: no ellipsis. */
export const FewPages: Story = { args: { total: 80, page: 2, pageSize: 25 } };
/** One page only: no "Go to page", both ends disabled. */
export const SinglePage: Story = { args: { total: 12, page: 1, pageSize: 25 } };
/** Another page size. */
export const TenPerPage: Story = { args: { page: 4, pageSize: 10 } };
/** Fully interactive (uncontrolled): numbers, ends, per page menu, Go to page. */
export const Interactive: Story = { args: { total: 500 } };
