import type { ReactNode } from 'react';

/** Row id (leads use `L0`, tracker rows `PX0`; list tables use a number or a string). */
export type RowId = string | number;

/** A table row: anything with an `id`. `dup` and `archived` draw the duplicate / archived row states (prototype `r.dup`, `r.archived`). */
export interface TableRow {
  id: RowId;
  /** Duplicate lead: the row is tinted (`tr.dup`). */
  dup?: boolean;
  /** Archived lead: the row is greyed (`tr.arch`). */
  archived?: boolean;
}

/** Sort state: the column key and the direction (`1` ascending, `-1` descending). `key: null` = unsorted (prototype `S.sort[k]`). */
export interface TableSort {
  key: string | null;
  dir: 1 | -1;
}

/**
 * Filters set from the column headers (prototype `S.colF`). Keys: `<colKey>` = chosen values of a choice column (`__none` = empty cells) ·
 * `@<colKey>` = one date filter (`today`, `yest`, `l7`, `nw`, `l30`, `none`, or `eq:2026-11-28` / `lt:…` / `gt:…`) · `#<colKey>` = chosen note counts (`No notes`, `1 note`…).
 */
export type TableFilters = Record<string, string[]>;

/** How a column filters. `choice` = list of the values in the column · `date` = date presets · `notes` = date presets and Number of notes. */
export type ColumnFilterSpec<R = never> =
  | { kind: 'choice'; /** Values of one row (default: the cell text). Several values put the row under each one. */ values?: (row: R) => string[]; /** Every value, in this order, even when no row has it (prototype `fspec.vals`): the list is not sorted by count. */ options?: readonly string[] }
  | { kind: 'date'; /** ISO date (`2026-11-28`) of a row, or `''` for none. */ date: (row: R) => string }
  | { kind: 'statusDate'; /** Heading of the status list. */ label: string; options: readonly string[]; status: (row: R) => string; /** ISO date of what the status says, or `''`. */ date: (row: R) => string }
  | { kind: 'statusHost'; /** Every status, in this order. */ statuses: readonly string[]; /** Every host company, in this order. */ hosts: () => string[]; status: (row: R) => string; /** Host companies of a row. */ rowHosts: (row: R) => string[] }
  | { kind: 'notes'; /** ISO dates of the notes of a row. */ dates: (row: R) => string[]; /** Number of notes of a row. */ count: (row: R) => number };

/** One column of the DataTable. */
export interface DataTableColumn<R extends TableRow = TableRow> {
  /** Column key. `act` = the Actions column (always last, never filterable, never resizable). */
  key: string;
  /** Header text (`.cell`). */
  label: ReactNode;
  /** Header text as plain string (sort aria-label, filter title). Default: `label` when it is a string. */
  title?: string;
  /** Width in px. Default 160 (220 for name / program / school / major, 130 for `act`). The table never draws it narrower than the header needs. */
  width?: number;
  /** Type icon in the header (registry name, drawn 16 px): `vx:calendar`, `tc:visa`. Omit for no icon. */
  icon?: string;
  /** Header is a sort button. */
  sortable?: boolean;
  /** Funnel in the header opens the column filter. `false` = no funnel (prototype `nof`). The first column never has one. Default: a choice filter. */
  filter?: ColumnFilterSpec<R> | false;
  /** The cell. */
  render: (row: R, index: number) => ReactNode;
  /** Plain text of the cell: used for sort, the choice filter and its counts. Default: `String(row[key])`. */
  text?: (row: R) => string;
  /** Sort value. Default: `text`. */
  sortValue?: (row: R) => string | number;
  /** Pinned to the left, after the first column. */
  pinned?: boolean;
  /** Hidden by the Columns settings. The first column and Actions cannot be hidden. */
  hidden?: boolean;
  /** Label under which a group of this column's value is drawn in a group row (Rank draws its tag). */
  groupLabel?: (group: string) => ReactNode;
  /** Values a row is grouped under (default: `text`). A row with several values appears in each group. */
  groupValues?: (row: R) => string[];
  /** Order of the groups (default: first seen). */
  groupOrder?: string[];
  /** Click copies this text (e-mail column: `td.copy-td`). */
  copy?: (row: R) => string | undefined;
}

/** Plain text of a column's header. */
export function columnTitle<R extends TableRow>(c: DataTableColumn<R>): string {
  return c.title ?? (typeof c.label === 'string' ? c.label : c.key);
}
