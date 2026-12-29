/** Reminders of a stage or a rule: channels, message templates and the texts built from them (prototype `REM_TPL`, `remWhen`, `remNice`, `REM_CC`). */
export interface Reminder {
  name?: string;
  /** WhatsApp, Email, SMS or Push Notification. */
  ch: string;
  /** Template name. */
  tpl: string;
  days: string;
  /** Attached file (WhatsApp / Email). */
  att?: string;
  /** `stage` = a stage reminder, `date` = relative to the rule's date, `unmet` = while the rule is not met. Default `unmet`. */
  mode?: 'stage' | 'date' | 'unmet';
  when?: 'Before' | 'After';
  /** Flight info: which flight. */
  ref?: string;
}

export const PUSH = 'Push Notification';
export const REM_CHANNELS = ['WhatsApp', 'Email', 'SMS', PUSH] as const;
export const REM_ICONS: Record<string, string> = { WhatsApp: 'vx:whatsapp', Email: 'vx:sms', SMS: 'vx:message-text', [PUSH]: 'vx:notification-bing' };
export const remAttachable = (ch: string) => ch === 'WhatsApp' || ch === 'Email';

/** `[background, border, icon]` of a reminder row, one soft colour per channel. */
const CC: Record<string, [string, string, string]> = { WhatsApp: ['#E9FBF0', '#A6EBC2', '#128C47'], Email: ['#FDECEA', '#F6C1BC', '#D93025'], [PUSH]: ['#F4F1FA', '#DED6EE', '#5B31AA'], SMS: ['#EBF5FF', '#C3DDFD', '#1C64F2'] };
export const remColors = (ch: string) => CC[ch] ?? CC[PUSH];

export interface ReminderTemplate { n: string; b: string; sub?: string }
const WA: Array<[string, string]> = [['interview_confirm','Hi {name}, this confirms your interview with {agency} today at {time}. The meeting link is below.'],['payment_due','Hi {name}, your {program} installment of {amount} is due on {date}. Reply if you need help.'],['documents_missing','Hi {name}, we still need your {document} to continue your application.'],['visa_appointment','Hi {name}, your visa appointment is on {date} at {time}. Bring your passport and DS-2019.'],['welcome_lead','Hi {name}, thanks for your interest in {program}! A team member will contact you soon.'],['travel_reminder','Hi {name}, your flight to {city} leaves on {date}. Safe travels!']];
export const REMINDER_TEMPLATES: Record<string, ReminderTemplate[]> = {
  WhatsApp: WA.map(([n, b]) => ({ n, b })),
 Email:[{n:'documents_missing_email',sub:'Documents still needed',b:'Hi {name},\n\nWe still need your {document} to continue your {program} application. Please upload it from your portal.\n\nThanks,\n{agency}'},{n:'payment_due_email',sub:'Your installment is due',b:'Hi {name},\n\nYour {program} installment of {amount} is due on {date}.\n\nThanks,\n{agency}'},{n:'interview_reminder_email',sub:'Interview reminder',b:'Hi {name},\n\nThis is a reminder of your interview on {date} at {time}.\n\nGood luck,\n{agency}'}],
 SMS:[{n:'sms_documents',b:'{agency}: Hi {name}, please upload your {document} to continue.'},{n:'sms_payment',b:'{agency}: Hi {name}, {amount} is due on {date}.'},{n:'sms_flight',b:'{agency}: Hi {name}, please add your flight details in the portal.'}],
 'Push Notification':[{n:'push_documents',sub:'Document needed',b:'Please upload your {document} to continue your application.'},{n:'push_payment',sub:'Payment due',b:'{amount} is due on {date}.'},{n:'push_flight',sub:'Add your flight',b:'Please add your flight details.'}]
};
/** Sample values of the "Live Preview". */
export const REMINDER_VARS: Record<string, string> = {city:'New York',name:'Omar',agency:'Levntura',program:'Work and Travel 2027',date:'12 Jan 2027',time:'10:00 AM',amount:'$500',document:'Passport'};

export const remNice = (s?: string) => String(s ?? '').replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase()).replace(/\bsms\b/gi, 'SMS').replace(/\bwhatsapp\b/gi, 'WhatsApp');
export const remRef = (type: string | undefined, r: { ref?: string }) => (type === 'Date' ? 'the date' : type === 'Meeting' ? 'the meeting' : type === 'Flight info' ? (r.ref || 'Destination flight').toLowerCase() : '');
export function remWhen(r: Pick<Reminder, 'days' | 'mode' | 'when' | 'ref'>, type?: string) {
  const d = +r.days || 0, dd = `${d} day${d === 1 ? '' : 's'}`;
  if (r.mode === 'stage') return d ? `${dd} after entering the stage` : 'When the student enters the stage';
  if (r.mode === 'date') return d ? `${dd} ${(r.when || 'Before').toLowerCase()} ${remRef(type, r)}` : `On ${remRef(type, r)}`;
  return d ? `${dd} after the stage starts, if not met` : 'When the stage starts, if not met';
}
