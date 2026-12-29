// Study Abroad stages: the 11 fixed stages and the ready action rules with their messages (prototype "Create program (Study Abroad)" and the 27 Dec stage actions).
import type { ActionMessage } from '@/components/organisms/StageActions';
import { PUSH, REM_CHANNELS } from '@/utils/reminders';
import { ACTION_DEFS, type ActionDef } from './saActionsData';
import type { RuleItem, WizStage } from './wizardStore';

/** Stage keys, in order. */
export const SA_STAGE_KEYS = ['Shortlist', 'Preparing', 'Uni Application', 'Offer', 'Deposit', 'Final Offer', 'Visa', 'Flight', 'Accommodation', 'Join', 'Commission'];
/** Stages that can be hidden, only while the program is created. */
export const SA_HIDABLE = ['Deposit', 'Accommodation', 'Visa', 'Flight'];
/** Display names (24 Dec): the key stays `Offer` / `Deposit`. */
const LABEL: Record<string, string> = { Offer: 'Initial Offer', Deposit: 'Student Decision' };
export const saStageLabel = (key: string) => LABEL[key] ?? key;
export const saStageKey = (name: string) => Object.keys(LABEL).find((k) => LABEL[k] === name) ?? name;
const ICON: Record<string, string> = { Commission: 'vx:wallet-money', Shortlist: 'tc:lead', Preparing: 'tc:application', 'Uni Application': 'vx:document-upload', 'Final Offer': 'vx:medal-star', Offer: 'tc:offer-letter', Deposit: 'vx:money', Accommodation: 'tc:accommodation', Visa: 'tc:visa', Flight: 'tc:flight-info', Join: 'tc:enrolled' };
export const saStageIcon = (name: string) => ICON[saStageKey(name)] ?? 'vx:layer';

const BASE_VARS = ['name', 'university', 'major', 'intake', 'program', 'agency'];
const up1 = (s: string) => s.replace(/^./, (c) => c.toUpperCase());
const mail = (t: string) => `Hi {name},\n\n${/^Hi \{name\}, /.test(t) ? up1(t.slice(11)) : t.replace(/^Congratulations \{name\}! /, 'Congratulations! ').replace(/^Good news \{name\}, /, 'Good news: ')}\n\nThanks,\n{agency}`;
/* the push text is the SMS text without the sender and greeting: the notification already shows the app's name */
const pushText = (t: string) => up1(t.replace(/^\{agency\}: (Hi \{name\}, )?/, '')).replace(' in the portal.', '.').replace('Check your portal.', 'Tap to see more.').replace('Check them in your portal.', 'Tap to check them.');
const bodyOf = (d: ActionDef, ch: string) => (ch === PUSH ? pushText(d[5]) : ch === 'WhatsApp' ? d[3] : ch === 'SMS' ? d[5] : mail(d[3]));

export const actionDef = (it: RuleItem) => (ACTION_DEFS[it.stk ?? ''] ?? []).find((d) => d[1] === it.outcome && d[0] === it.rn);
/** `{variables}` a message of this action may use. */
export const actionVars = (it: RuleItem) => [...BASE_VARS, ...(actionDef(it)?.[6] ?? [])];
/** The outcomes of the rule's action. */
export const actionOutcomes = (it: RuleItem) => (ACTION_DEFS[it.stk ?? ''] ?? []).filter((d) => d[0] === it.rn).map((d) => d[1]);

/** The ready action rules of a stage (`saActSeed`); fixed ids so that the review page can compare with the last published version. */
export const saActSeed = (key: string): RuleItem[] => (ACTION_DEFS[key] ?? []).map((d, i) => ({
  id: `act-${key.replace(/\W/g, '')}-${i}`, kind: 'rule', act: true, stk: key, rn: d[0], name: d[0], outcome: d[1], req: false, vis: 'Public', desc: '', note: '', opts: [],
  msgs: REM_CHANNELS.map((ch): ActionMessage => ({ ch, on: 1, ready: 1, sub: ch === 'Email' || ch === PUSH ? d[4] : '', b: bodyOf(d, ch), att: '', days: '0' })),
}));
/** The 11 stages with their ready actions. */
export const saStages = (newId: () => string): WizStage[] => SA_STAGE_KEYS.map((k) => ({
  id: k === 'Visa' ? 'st-visa' : newId(), name: saStageLabel(k), fixedSt: true, hidden: false, desc: '', docName: '', videoName: '', items: saActSeed(k),
}));
/** A program or template saved before the action rules has none yet (`saActFill`). */
export const needsActFill = (stages: WizStage[]) => stages.some((s) => ACTION_DEFS[saStageKey(s.name)] && !s.items.some((x) => x.act));
export function saActFill(stages: WizStage[]) {
  stages.forEach((s) => { const k = saStageKey(s.name); if (ACTION_DEFS[k] && !s.items.some((x) => x.act)) s.items = [...saActSeed(k), ...s.items]; });
}
