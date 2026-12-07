import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { AddSchoolsDrawer, type UploadRow } from './AddSchoolsDrawer';
import { programsOf, SCHOOL } from '../_shared/saData';

const rows: UploadRow[] = [
  { name: 'TUM', school: SCHOOL.tum, picked: true },
  { name: 'RWTH', school: SCHOOL.rwth, picked: true, inCatalog: true },
  { name: 'Hogwarts', school: null },
];

const meta = {
  title: 'Study Abroad/AddSchoolsDrawer',
  component: AddSchoolsDrawer,
  args: { tab: 'upload', inline: true, open: true },
  render: (a) => { const [t, setT] = useState(a.tab); return <AddSchoolsDrawer {...a} tab={t} onTab={setT} />; },
} satisfies Meta<typeof AddSchoolsDrawer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const UploadEmpty: Story = { name: 'Upload, empty' };
export const UploadMatched: Story = { name: 'Upload, rows matched', args: { fileName: 'partners.xlsx', rows } };
export const UploadError: Story = { name: 'Upload, error', args: { fileName: 'notes.pdf', error: 'Only XLSX, XLS or CSV files are supported.' } };
export const WebEmpty: Story = { name: 'Website, empty', args: { tab: 'web' } };
export const WebError: Story = { name: 'Website, no match', args: { tab: 'web', url: 'https://www.unknown.edu', urlError: 'No school with this website is in the Ticlick database yet. Check the link, or ask the data team to add it.' } };
export const WebFound: Story = { name: 'Website, school found', args: { tab: 'web', url: 'https://www.tum.de', found: SCHOOL.tum, foundPrograms: programsOf('tum').length } };
