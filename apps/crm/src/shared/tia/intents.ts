/** Which intent a message asks for — the prototype's `run()` routing, in the same order. */
export type IntentName =
  | 'error' | 'selSummary' | 'assign' | 'leadSummary' | 'draft' | 'note' | 'setFu' | 'summary' | 'overdue' | 'listQualified' | 'listContacted'
  | 'addLead' | 'mine' | 'exportX' | 'assignFiltered' | 'openLead' | 'taskOrInvoice' | 'fallback';

export interface IntentContext {
  /** A lead page is open. */
  lead: boolean;
  /** Rows selected in Leads. */
  selected: number;
  /** Look a lead up by lower-case name (for "Open <name>"). */
  hasLeadNamed: (lower: string) => boolean;
}

/** Route a message to an intent (the prototype's regular expressions, unchanged). */
export function routeIntent(text: string, c: IntentContext): { intent: IntentName; draftMode?: '' | 'formal' | 'short'; openName?: string } {
  const t = text.toLowerCase();
  if (/error|fail/.test(t)) return { intent: 'error' };
  if (c.selected && /summarize these/.test(t)) return { intent: 'selSummary' };
  if (c.selected && /assign/.test(t)) return { intent: 'assign' };
  if (c.lead && /this lead/.test(t)) return { intent: 'leadSummary' };
  if (c.lead && /draft|follow-up message|formal|shorter/.test(t)) return { intent: 'draft', draftMode: /formal/.test(t) ? 'formal' : /shorter/.test(t) ? 'short' : '' };
  if (c.lead && /note/.test(t)) return { intent: 'note' };
  if (c.lead && /follow-up date|follow up date|set a follow/.test(t)) return { intent: 'setFu' };
  if (/summary|today|my day/.test(t)) return { intent: 'summary' };
  if (/overdue/.test(t)) return { intent: 'overdue' };
  if (/qualified|show.*lead|all leads/.test(t)) return { intent: 'listQualified' };
  if (/contacted/.test(t)) return { intent: 'listContacted' };
  if (/add lead|new lead|create lead/.test(t)) return { intent: 'addLead' };
  if (/only mine/.test(t)) return { intent: 'mine' };
  if (/export/.test(t)) return { intent: 'exportX' };
  if (/assign them/.test(t)) return { intent: 'assignFiltered' };
  const om = /^open (.+)$/.exec(t);
  if (om && c.hasLeadNamed(om[1].trim())) return { intent: 'openLead', openName: om[1].trim() };
  if (/add task|add invoice/.test(t)) return { intent: 'taskOrInvoice' };
  return { intent: 'fallback' };
}

/** Suggestions by context: selected rows · a lead · general. */
export const chipsFor = (selected: number, lead: boolean): string[] =>
  selected ? ['Summarize these leads', 'Assign them'] : lead ? ['Summarize this lead', 'Draft a follow-up', 'Add a note', 'Set a follow-up date'] : ['Summary for today', 'Show qualified leads', 'Overdue follow-ups', 'Add Lead', 'Add Task', 'Add Invoice'];

/** The "/" commands: this context's suggestions plus the four general ones. */
export const commandsFor = (selected: number, lead: boolean): string[] => [...new Set([...chipsFor(selected, lead), 'Summary for today', 'Show qualified leads', 'Overdue follow-ups', 'Add Lead'])];
