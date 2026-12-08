import type { TiaField } from '@/components/organisms/AskTia';
import type { Rich } from './data';

/** What a click inside a message does (prototype `data-topen / data-tgo / data-tfilter / data-trun`). */
export type Action =
  | { k: 'open'; id: string }
  | { k: 'go'; path: string }
  | { k: 'filter'; status: string }
  | { k: 'run'; text: string };

export type Cell = string | { pill: string } | { late: string };
export type BasedPart = string | { label: string; act: Action };

export type ConfirmKind = 'lead' | 'note' | 'fu' | 'assign' | 'export';
export interface DoneInfo { text: string; link?: { label: string; act: Action }; undo?: () => void }

/** The blocks of one Tia answer. State of a card lives here, so a card keeps its place when the column closes and opens. */
export type Block =
  | { id: string; t: 'text'; rich: Rich; upto: number }
  | { id: string; t: 'stats'; stats: { value: number; label: string; warn?: boolean; act: Action }[] }
  | { id: string; t: 'mini'; title: string; small: string; head: string[]; rows: { key: string; cells: Cell[]; act: Action }[]; footer?: { label: string; act: Action } }
  | { id: string; t: 'record'; title: string; small: string; rows: [string, string][]; gaps: string[] }
  | { id: string; t: 'draft'; title: string; small: string; text: string }
  | { id: string; t: 'error'; retry: string }
  | { id: string; t: 'chips'; items: string[] }
  | { id: string; t: 'based'; parts: BasedPart[] }
  | { id: string; t: 'copy' }
  | { id: string; t: 'form'; programs: string[]; state: 'open' | 'sent'; sent?: string }
  | { id: string; t: 'confirm'; kind: ConfirmKind; title: string; fields: TiaField[]; note?: string; state: 'pending' | 'saving' | 'cancelled' | 'done' | 'undone'; done?: DoneInfo };

export interface UserMsg { id: string; role: 'user'; text: string }
export interface TiaMsg { id: string; role: 'tia'; phase: 'working' | 'done' | 'error' | 'stopped'; status: string; steps: string[]; blocks: Block[] }
export type Msg = UserMsg | TiaMsg;

export type View = 'empty' | 'chat' | 'history' | 'kb' | 'kbnew';
export type Phase = 'thinking' | 'searching' | 'asking' | 'typing' | 'doing';
