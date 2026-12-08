import type { ReactNode } from 'react';

/** Which screen of the panel is showing. `empty` = greeting + chips, `chat` = the conversation. */
export type TiaView = 'empty' | 'chat' | 'history' | 'kb' | 'kbnew';

/** What Tia is doing while busy; sets the speed of the light on the divider. `doing` = saving a confirmed change. */
export type TiaPhase = 'thinking' | 'searching' | 'asking' | 'typing' | 'doing';

/** What a click on a stat tile or a link does. `go` navigates, `filter` opens Leads filtered by a status, `run` asks Tia again, `open` opens a lead. */
export type TiaAction = { kind: 'go'; to: string } | { kind: 'filter'; status: string } | { kind: 'run'; text: string } | { kind: 'open'; id: string };

/** One stat tile of a summary. */
export interface TiaStat {
  value: number | string;
  label: string;
  /** Orange number (overdue). */
  warn?: boolean;
  action: TiaAction;
}

/** A cell of the small table: `nm` bold name, `pill` status pill (text, empty = dash), `due` orange date, plain text otherwise. */
export interface TiaCell {
  kind?: 'nm' | 'pill' | 'due';
  text: string;
}
export interface TiaMiniRow {
  /** Lead opened when the row is pressed. */
  openId?: string;
  cells: TiaCell[];
}

/** A field of a confirm card or the lead form. */
export type TiaField =
  | { type: 'text' | 'email'; name: string; label: string; value: string; required?: boolean; placeholder?: string; maxLength?: number }
  | { type: 'textarea'; name: string; label: string; value: string; maxLength?: number }
  | { type: 'date'; name: string; label: string; value: string; min?: string }
  | { type: 'select'; name: string; label: string; value: string; options: string[]; field?: string }
  | { type: 'note'; text: string };

/** Values of a confirm card, by field name. */
export type TiaValues = Record<string, string>;

/** One part of a Tia reply, in the order it is drawn. */
export type TiaPart =
  /** The sentence; `html` carries `<b>` only (escaped by whoever builds it). */
  | { t: 'text'; html: string }
  | { t: 'stats'; items: TiaStat[] }
  | { t: 'mini'; title: string; small: string; head: string[]; rows: TiaMiniRow[]; footer?: { label: string; action: TiaAction } }
  | { t: 'record'; title: string; small: string; rows: [string, string][]; gaps?: string[] }
  | { t: 'draft'; title: string; small: string; text: string }
  | { t: 'confirm'; id: string; title: string; fields: TiaField[]; state: 'wait' | 'saving' }
  | { t: 'leadForm'; id: string; fields: TiaField[]; errors?: Record<string, string> }
  | { t: 'done'; html: string; undo?: boolean; openId?: string }
  | { t: 'muted'; tag: 'Cancelled' | 'Undone' | 'Sent'; text: string }
  | { t: 'error'; text: string; retry?: string }
  /** "Based on:" row: a plain string is text, an object is a link that runs its action. */
  | { t: 'based'; items: (string | { label: string; action: TiaAction })[] }
  | { t: 'chips'; items: string[] }
  | { t: 'tools' };

/** A message the user sent. */
export interface TiaUserMessage {
  id: string;
  role: 'user';
  text: string;
}
/** A Tia reply. `live` = still working (shimmering status), `done` = finished (the status becomes "Checked n sources"), `error`, `stopped`. */
export interface TiaReplyMessage {
  id: string;
  role: 'tia';
  status: 'live' | 'done' | 'error' | 'stopped';
  /** Text next to the ring while live (the current step, e.g. "Looking through your leads…"). */
  statusText?: string;
  steps: string[];
  stepsOpen?: boolean;
  parts: TiaPart[];
}
export type TiaMessage = TiaUserMessage | TiaReplyMessage;

/** A chat in the history list. */
export interface TiaChat {
  title: string;
  day: string;
}

/** The context chip above the composer ("Context: Omar Khaled · #9847253"). */
export interface TiaContext {
  /** Bold part. */
  label: string;
  /** What comes before it. Default "Context: ". */
  prefix?: string;
}

/** Everything the panel can ask its owner to do. All optional. */
export interface AskTiaActions {
  onClose?: () => void;
  onNewChat?: () => void;
  onOpenHistory?: () => void;
  onBack?: () => void;
  onOpenKnowledge?: () => void;
  onOpenKnowledgeForm?: () => void;
  onToggleMic?: () => void;
  onToggleVoice?: () => void;
  onDropContext?: () => void;
  onSubmit?: (text: string) => void;
  onStop?: () => void;
  /** A chip, a follow-up, a command from the "/" list or "Retry". */
  onRun?: (text: string) => void;
  onAction?: (a: TiaAction) => void;
  onToggleSteps?: (messageId: string) => void;
  onConfirm?: (id: string, values: TiaValues) => void;
  onCancel?: (id: string) => void;
  onUndo?: (messageId: string) => void;
  onLeadForm?: (id: string, values: TiaValues) => void;
  onAttach?: () => void;
  onMicDictate?: () => void;
  onKnowledgeSave?: (name: string) => void;
  onWidthChange?: (w: number, persist: boolean) => void;
}

export type TiaNode = ReactNode;
