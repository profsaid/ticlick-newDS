import type { TiaField, TiaResultTone } from '@/components/organisms/AskTia';
import type { Rich } from './data';
import type { FlowKind } from './flows';

/** What a click inside a message does (prototype `data-topen / data-tgo / data-tfilter / data-trun`). */
export type Action =
  | { k: 'open'; id: string }
  | { k: 'go'; path: string }
  | { k: 'filter'; status: string }
  | { k: 'run'; text: string };

export type BasedPart = string | { label: string; act: Action };

/** The right side of a list row: a status pill or a due date. */
export type ListRight = { pill: string } | { late: string };
export interface ListRowData { key: string; name: string; sub?: string; right?: ListRight; act?: Action }

/** One result card (created / undone / cancelled / error / no access). */
export interface ResultData {
  tone: TiaResultTone;
  title: string;
  sub: string;
  name?: string;
  meta?: string;
  person?: boolean;
  icon?: string;
  chips?: string[];
  kind?: string;
  open?: Action;
  /** Table label to download again. */
  dl?: string;
  /** Text to run again. */
  retry?: string;
  /** The change can be undone (the undo function lives in the provider). */
  undoable?: boolean;
  burst?: boolean;
}

/** What sits under the fields of a confirm card. */
export type ConfirmNote = { text: string } | { total: true };

/** Kinds of confirm card: the five fixed ones and `gen` (the six "Add …" flows). */
export type ConfirmKind = 'lead' | 'note' | 'fu' | 'assign' | 'export' | 'gen' | 'bulk';

/** The blocks of one Tia answer. State of a card lives here, so a card keeps its place when the column closes and opens. */
export type Block =
  | { id: string; t: 'text'; rich: Rich; upto: number }
  | { id: string; t: 'stats'; stats: { value: number; label: string; warn?: boolean; act: Action }[] }
  | { id: string; t: 'list'; icon: string; title: string; count: string | number; rows: ListRowData[]; footer?: { label: string; act: Action } }
  | { id: string; t: 'record'; title: string; small: string; rows: [string, string][]; gaps: string[] }
  | { id: string; t: 'draft'; title: string; small: string; text: string }
  | { id: string; t: 'nil'; title: string; text: string; icon: string }
  | { id: string; t: 'unsure' }
  | { id: string; t: 'chips'; items: string[] }
  | { id: string; t: 'based'; parts: BasedPart[]; scope: boolean }
  | { id: string; t: 'tools'; at: number; feedback: 'up' | 'down' | null }
  | { id: string; t: 'form'; kind: 'lead' | FlowKind; fields: TiaField[]; title: string }
  | { id: string; t: 'confirm'; kind: ConfirmKind; flow?: FlowKind; title: string; name: string; icon: string; fields: TiaField[]; note?: ConfirmNote; saving: boolean; bulk?: string; rev?: number }
  /** v1.11 `bulkHelp`: choose the files or download the template. */
  | { id: string; t: 'pick'; kind: string }
  /** Rows of a bulk import that were not saved, with Retry. */
  | { id: string; t: 'lost'; bulk: string; count: string; one: boolean; names: string[] }
  /** Rows left out of a bulk import: finish them in the review or download them. */
  | { id: string; t: 'left'; bulk: string; count: string; many: boolean; pdf: boolean }
  | { id: string; t: 'result'; r: ResultData };

export interface UserMsg { id: string; role: 'user'; text: string; files?: { name: string; size: string; sheet: boolean }[] }
export interface TiaMsg { id: string; role: 'tia'; phase: 'working' | 'done' | 'error' | 'stopped'; status: string; steps: string[]; errorText?: string; blocks: Block[] }
export type Msg = UserMsg | TiaMsg;

/** Views of the column. `history`, `settings`, `kb`, `kbd`, `kbnew` are the menu sheets (no composer). */
export type View = 'empty' | 'chat' | 'history' | 'settings' | 'kb' | 'kbd' | 'kbnew';
export type Phase = 'thinking' | 'searching' | 'asking' | 'typing' | 'doing';
