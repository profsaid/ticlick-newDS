import type { FilterField } from './FilterPanel';

/** Sample fields for the stories (prototype Leads filter). */
export const FIELDS: FilterField[] = [
  { id: 'show', label: 'Show', type: 'radio', values: ['Show all', 'Active only', 'Archived only'], current: 'Active only' },
  { id: 'x:assigned', label: 'Assignee', values: ['Aya Alaa', 'Saad Mohamed', 'Mohamed Ali'], selected: ['Aya Alaa', 'Saad Mohamed'] },
  { id: 'c:gender', label: 'Gender', values: ['Male', 'Female'], selected: [] },
  { id: 'c:rank', label: 'Ranks', values: ['Hot', 'Warm', 'Cold'], selected: [] },
  { id: 'dup', label: 'Duplicates', type: 'dup', values: ['Duplicate email', 'Exclude duplicates - Email'], selected: [], excludes: { 'Duplicate email': 'Exclude duplicates - Email', 'Exclude duplicates - Email': 'Duplicate email' } },
  { id: 'ndate', label: 'Note created date', type: 'date', current: '' },
];

/** The Leads page's own Filter fields (prototype `FSPEC.leads`, in the order the panel shows them: Assignee first, then Show only). Nothing chosen. */
export const LEADS_FIELDS: FilterField[] = [
  { id: 'x:assigned', label: 'Assignee', values: ['Mohamed Saeed', 'Ahmad Al-Mashaikh', 'Saad Mohamed', 'Aya Alaa', 'Ehab Mutaweaa'], selected: [] },
  { id: 'show', label: 'Show only', type: 'radio', values: ['Show all', 'Active only', 'Archived only'], current: 'Active only' },
  { id: 'x:status', label: 'Statuses', values: ['Qualified', 'High Q', 'No Answer', 'Contacted', 'Canceled', 'Interested', 'Price', 'Enrolled', 'Screened', 'Not Qualified'], selected: [] },
  { id: 'x:src', label: 'Sources', values: ['Facebook Ads', 'Instagram', 'Website', 'WhatsApp', 'Referral', 'Walk-in'], selected: [] },
  { id: 'x:prog', label: 'Programs', values: ['Travel in Turkey', 'WT USA', 'English in UK', 'Internship', 'Camp Counselor', 'Summer Work & Travel', 'Au Pair USA', 'Teach Abroad', 'Volunteer in Spain', 'Hospitality in Dubai', 'Engineering in Germany', 'Business in the UK', 'Medicine in Hungary', 'Design in Italy', 'Computer Science in the Netherlands', 'Fashion in France', 'Law in Ireland', 'Architecture in Spain'], selected: [] },
  { id: 'x:ref', label: 'Referrals', values: ['Global Bridge · Partner', 'Nile Edu · Sub-agent', 'Omar Khaled · Student', 'Aya Alaa · Employee', 'Travel Gates · Partner'], selected: [] },
  { id: 'x:lbl', label: 'Labels', values: ['Design', 'VIP', 'Urgent', 'Scholarship', 'Returning', 'Docs missing'], selected: [] },
  { id: 'x:screen', label: 'Screening meeting date', type: 'dq', none: true, current: '' },
  { id: 'x:created', label: 'Created date', type: 'dq', current: '' },
  { id: 'x:upd', label: 'Last update', type: 'dq', current: '' },
  { id: 'dup', label: 'Duplicates', type: 'dup', values: ['Duplicate email', 'Exclude duplicates - Email'], selected: [], excludes: { 'Duplicate email': 'Exclude duplicates - Email', 'Exclude duplicates - Email': 'Duplicate email' } },
  { id: 'ndate', label: 'Note created date', type: 'dq', current: '' },
  { id: 'x:nnotes', label: 'Number of notes', values: ['No notes', '1 note', '2 notes'], selected: [] },
  { id: 'x:nby', label: 'Note by', values: ['Mohamed Saeed', 'Ahmad Al-Mashaikh', 'Saad Mohamed', 'Aya Alaa', 'Ehab Mutaweaa', 'Elif Campus German', 'Travel Gates', 'Global Bridge', 'CIEE'], selected: [] },
  { id: 'x:nfu', label: 'Next follow-up date', type: 'dq', none: true, current: '' },
  { id: 'x:fus', label: 'Follow-up status', values: ['Overdue', 'Due today', 'Upcoming', 'Resolved'], selected: [] },
  { id: 'x:dob', label: 'Birth date', type: 'dq', none: true, current: '' },
  { id: 'x:eng', label: 'English level', values: ['Beginner', 'Lower intermediate', 'Intermediate', 'Upper intermediate', 'Advanced'], selected: [] },
  { id: 'x:rank', label: 'Ranks', values: ['Hot', 'Warm', 'Cold'], selected: [] },
];
