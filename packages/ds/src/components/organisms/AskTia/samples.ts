import type { TiaChat, TiaMessage, TiaReplyMessage } from './types';

/** Sample conversation data for the stories — the prototype's own sample copy and numbers (v1.2.0, Leads page, 8 Dec 2026). */
export const GENERAL_CHIPS = ['Summary for today', 'Show qualified leads', 'Overdue follow-ups', 'Add Lead', 'Add Task', 'Add Invoice'];
export const LEAD_CHIPS = ['Summarize this lead', 'Draft a follow-up', 'Add a note', 'Set a follow-up date'];
export const SELECTED_CHIPS = ['Summarize these leads', 'Assign them'];
export const COMMANDS = [...GENERAL_CHIPS];
export const LEAD_COMMANDS = [...LEAD_CHIPS, 'Summary for today', 'Show qualified leads', 'Overdue follow-ups', 'Add Lead'];
export const CHATS: TiaChat[] = [{ title: 'Give me a summary for today.', day: 'Today' }, { title: 'Which leads are Qualified?', day: 'Today' }, { title: 'Help me add a new lead.', day: '25 Nov' }];

export const user = (id: string, text: string): TiaMessage => ({ id, role: 'user', text });
export const reply = (id: string, steps: string[], parts: TiaReplyMessage['parts'], o: Partial<TiaReplyMessage> = {}): TiaReplyMessage => ({ id, role: 'tia', status: 'done', steps, parts, ...o });

export const SUMMARY: TiaMessage[] = [user('u1', 'Summary for today'), reply('r1', ['Checking your notes', 'Looking through your leads', 'Looking through your follow-ups'], [
  { t: 'text', html: 'Here\'s your day. <b>107 follow-ups are overdue</b> and 10 new leads came in since yesterday — 0 of them are already Qualified.' },
  { t: 'stats', items: [
    { value: 10, label: 'New leads since yesterday', action: { kind: 'go', to: 'leads' } },
    { value: 231, label: 'Qualified leads', action: { kind: 'filter', status: 'Qualified' } },
    { value: 107, label: 'Overdue follow-ups', warn: true, action: { kind: 'run', text: 'Overdue follow-ups' } },
    { value: 231, label: 'Contacted leads', action: { kind: 'filter', status: 'Contacted' } }] },
  { t: 'based', items: ['Based on:', { label: 'Leads created since 7 Dec 2026', action: { kind: 'go', to: 'leads' } }, '·', { label: 'Follow-ups due before 8 Dec 2026', action: { kind: 'go', to: 'leads/follow-ups' } }] },
  { t: 'chips', items: ['Overdue follow-ups', 'Show qualified leads', 'Add Lead'] }, { t: 'tools' }])];

export const QUALIFIED: TiaMessage[] = [user('u1', 'Show qualified leads'), reply('r1', ['Looking through your leads', 'Checking the answer'], [
  { t: 'text', html: 'You have <b>231 Qualified leads</b>. Here are the newest 5.' },
  { t: 'mini', title: 'Leads', small: '5 of 231', head: ['Lead', 'Status', 'Assigned to'], rows: [['Hana Fathy', 'Saad Mohamed', 'L1436'], ['Hana Adel', 'Aya Alaa', 'L1286'], ['Hana Khaled', 'Aya Alaa', 'L986'], ['Hana Mostafa', 'Saad Mohamed', 'L836'], ['Hana Tarek', 'Aya Alaa', 'L686']]
    .map(([n, o, id]) => ({ openId: id, cells: [{ kind: 'nm' as const, text: n }, { kind: 'pill' as const, text: 'Qualified' }, { text: o }] })), footer: { label: 'Open in Leads with this filter →', action: { kind: 'filter', status: 'Qualified' } } },
  { t: 'based', items: ['Based on:', { label: 'Leads · Status = Qualified', action: { kind: 'filter', status: 'Qualified' } }, '· newest first · archived not included'] },
  { t: 'chips', items: ['Only mine', 'Export to Excel', 'Assign them'] }, { t: 'tools' }])];

export const OVERDUE: TiaMessage[] = [user('u1', 'Overdue follow-ups'), reply('r1', ['Looking through your follow-ups'], [
  { t: 'text', html: '<b>107 follow-ups</b> are past their date. Adam is the oldest — 3 days.' },
  { t: 'mini', title: 'Overdue follow-ups', small: '5 of 107', head: ['Lead', 'Due', 'Assigned to'], rows: [['Adam Fathy', 'Ahmad Al-Mashaikh', 'L9'], ['Lina Khaled', 'Mohamed Saeed', 'L111'], ['Omar Fathy', 'Aya Alaa', 'L210'], ['Adam Adel', 'Mohamed Saeed', 'L1059'], ['Ziad Adel', 'Ahmad Al-Mashaikh', 'L1077']]
    .map(([n, o, id]) => ({ openId: id, cells: [{ kind: 'nm' as const, text: n }, { kind: 'due' as const, text: '5 Dec 2026' }, { text: o }] })), footer: { label: 'Open Follow-ups →', action: { kind: 'go', to: 'leads/follow-ups' } } },
  { t: 'based', items: ['Based on:', { label: 'Follow-ups', action: { kind: 'go', to: 'leads/follow-ups' } }, '· due before 8 Dec 2026 · not resolved'] },
  { t: 'chips', items: ['Open Adam Fathy', 'Show qualified leads'] }, { t: 'tools' }])];

export const LEAD_SUMMARY: TiaMessage[] = [user('u1', 'Summarize this lead'), reply('r1', ['Reading the lead', 'Checking notes and follow-ups', 'Checking programs'], [
  { t: 'text', html: '<b>Omar Khaled</b> is <b>No Answer</b>, interested in <b>Travel in Turkey</b>, assigned to Saad Mohamed. The gaps to act on are below.' },
  { t: 'record', title: 'Lead', small: '#9847253', rows: [['Email', 'omar.khaled@mail.com'], ['Phone Number', '+20 1001234560'], ['Status', 'No Answer'], ['Next follow-up', '—'], ['Assigned to', 'Saad Mohamed'], ['Created', '7 Dec 2026']], gaps: ['No follow-up date'] },
  { t: 'based', items: ['Based on: Omar Khaled · lead record, notes (0), follow-ups'] },
  { t: 'chips', items: ['Set a follow-up date', 'Draft a follow-up', 'Add a note'] }, { t: 'tools' }])];

export const DRAFT: TiaMessage[] = [user('u1', 'Draft a follow-up'), reply('r1', ['Reading the lead', 'Checking notes'], [
  { t: 'text', html: 'Here\'s a draft for Omar.' },
  { t: 'draft', title: 'Follow-up message', small: 'WhatsApp / Email', text: 'Hi Omar,\n\nGreat speaking with you today! Applications for Travel in Turkey are open now, so this is a good moment to start. Would you like me to send the application link, or shall we do a quick call this week to walk through it together?\n\nBest regards,\nSaeed Gamal' },
  { t: 'chips', items: ['Make it shorter', 'Make it more formal', 'Set a follow-up date'] }, { t: 'tools' }])];

export const EXPORT_CONFIRM: TiaMessage[] = [user('u1', 'Export to Excel'), reply('r1', ['Preparing the export'], [
  { t: 'text', html: 'I\'ll export the Qualified leads. Change anything before you confirm.' },
  { t: 'confirm', id: 'export', title: 'Export leads to Excel', state: 'wait', fields: [
    { type: 'select', name: 'status', label: 'Status', value: 'Qualified', options: ['Qualified', 'Contacted', 'All statuses'] },
    { type: 'select', name: 'archived', label: 'Include archived', value: 'No', options: ['No', 'Yes'] }] }])];

export const NOTE_CONFIRM: TiaMessage[] = [user('u1', 'Add a note'), reply('r1', ['Reading the lead'], [
  { t: 'text', html: 'I\'ll add this note to Omar Khaled. Edit it if you like.' },
  { t: 'confirm', id: 'note', title: 'Add note — Omar Khaled', state: 'wait', fields: [{ type: 'textarea', name: 'note', label: 'Note', value: 'Reviewed today (8 Dec 2026).', maxLength: 500 }] }])];

export const NOTE_SAVING: TiaMessage[] = [NOTE_CONFIRM[0], { ...(NOTE_CONFIRM[1] as TiaReplyMessage), parts: [NOTE_CONFIRM[1].role === 'tia' ? (NOTE_CONFIRM[1] as TiaReplyMessage).parts[0] : { t: 'tools' }, { t: 'confirm', id: 'note', title: 'Add note — Omar Khaled', state: 'saving', fields: [{ type: 'textarea', name: 'note', label: 'Note', value: 'Reviewed today (8 Dec 2026).', maxLength: 500 }] }] }];

export const NOTE_DONE: TiaMessage[] = [user('u1', 'Add a note'), reply('r1', ['Reading the lead'], [
  { t: 'text', html: 'I\'ll add this note to Omar Khaled. Edit it if you like.' }, { t: 'done', html: 'Note added', undo: true }])];

export const CANCELLED: TiaMessage[] = [user('u1', 'Add a note'), reply('r1', ['Reading the lead'], [
  { t: 'text', html: 'I\'ll add this note to Omar Khaled. Edit it if you like.' }, { t: 'muted', tag: 'Cancelled', text: 'Add note — Omar Khaled: nothing was changed.' }])];

export const UNDONE: TiaMessage[] = [user('u1', 'Add a note'), reply('r1', ['Reading the lead'], [
  { t: 'text', html: 'I\'ll add this note to Omar Khaled. Edit it if you like.' }, { t: 'muted', tag: 'Undone', text: 'Change reverted.' }])];

export const BUSY: TiaMessage[] = [user('u1', 'Summary for today'), reply('r1', ['Checking your notes', 'Looking through your leads', 'Looking through your follow-ups'], [], { status: 'live', statusText: 'Checking your notes…' })];
export const STEPS_OPEN: TiaMessage[] = SUMMARY.map((m) => (m.role === 'tia' ? { ...m, stepsOpen: true } : m));
export const ERROR: TiaMessage[] = [user('u1', 'error'), reply('r1', [], [{ t: 'error', text: 'I couldn\'t reach your leads right now. Nothing was changed.', retry: 'Summary for today' }], { status: 'error' })];
export const STOPPED: TiaMessage[] = [user('u1', 'Summary for today'), reply('r1', [], [{ t: 'text', html: 'Stopped.' }], { status: 'stopped' })];
export const LEAD_FORM: TiaMessage[] = [user('u1', 'Add Lead'), reply('r1', ['Reading your message'], [
  { t: 'text', html: 'Sure — fill what you know. I\'ll check for duplicates before anything is saved.' },
  { t: 'leadForm', id: 'lead', fields: [
    { type: 'text', name: 'n', label: 'Full name', value: '', required: true, maxLength: 80 }, { type: 'email', name: 'e', label: 'Email', value: '', required: true, maxLength: 80 },
    { type: 'text', name: 'p', label: 'Phone Number', value: '', placeholder: '+20 10 0000 0000' }, { type: 'select', name: 'g', label: 'Programs', value: 'Travel in Turkey', options: ['Travel in Turkey', 'Engineering in Germany'], field: 'Programs' }] }])];
export const LEAD_FORM_ERRORS: TiaMessage[] = LEAD_FORM.map((m) => (m.role === 'tia' ? { ...m, parts: [m.parts[0], { ...m.parts[1], errors: { n: 'Enter the full name', e: 'Enter a valid email, like name@mail.com' } } as TiaReplyMessage['parts'][number]] } : m));
