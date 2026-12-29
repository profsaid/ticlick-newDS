/** The values of one placement, keyed like the prototype's form (`pos`, `host`, `start`, …). Links and uploads are arrays. */
export type PlacementValues = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

/** A row of the Placements list the wizard and the duplicate check read. */
export interface PlacementListItem { id: string; pos: string; host: string; city: string; state: string; country: string; wage: string; rent: string; open?: string; start: string; end: string; prog?: string }

export type BulkKind = 'placement' | 'lead' | 'participant';

export interface PlacementEnv {
  /* lists the form reads and adds to (same arrays all the time) */
  HOSTS: string[];
  SPON: string[];
  HOSTX: Record<string, Record<string, any>>; // eslint-disable-line @typescript-eslint/no-explicit-any
  /** Logos of sponsors added with a placement. */
  SPX: Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  PL_LIST: PlacementListItem[];
  programs: () => string[];
  owners: () => string[];
  countries: string[];
  /** Placements added in this session. */
  added: () => { v?: PlacementValues }[];
  /* duplicate check of leads and participants */
  leads: () => { name: string; email: string; phone: string }[];
  participants: () => { name: string; email: string; phone: string }[];
  participantFields: () => { k: string; l: string; t: string; req?: number; ph?: string; opts?: () => string[] }[];
  wantKind: () => string;
  today: () => string;
  fmtD: (iso: string) => string;
  toast: (message: string) => void;
  hint: (message: string) => void;
  undoToast: (message: string, undo: () => void, label?: string) => void;
  sfx: (kind: 'tick') => void;
  loadPdf: () => Promise<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  /** Ask Tia is open: short notes show inside it. */
  chatOpen: () => boolean;
  /* what the host does with a batch */
  /** The review closed or changed: draw its chat card again. */
  changed: (batch: any) => void; // eslint-disable-line @typescript-eslint/no-explicit-any
  /** Submit from the review of a chat batch: press the card's confirm button. */
  confirm: (batch: any) => void; // eslint-disable-line @typescript-eslint/no-explicit-any
  /** Submit from View Placements (add or edit). */
  save: (batch: any) => void; // eslint-disable-line @typescript-eslint/no-explicit-any
}

/* eslint-disable @typescript-eslint/no-explicit-any */
/** What `createPlacementEngine` gives back. The engine is the prototype's plain script, so its objects stay loosely typed. */
export interface PlacementEngine {
  PSTEP: string[];
  PLF: any[];
  SHK: string[];
  BD: Record<string, any>;
  BK: Record<string, any>;
  FILE_MAX: number;
  ROW_MAX: number;
  PDF_MAX: number;
  /** Gives a batch of the chat its id. */
  register: (batch: any) => string;
  fsz: (bytes: number) => string;
  isPdf: (file: File) => boolean;
  isSheet: (file: File) => boolean;
  vTxt: (value: any) => string;
  wageTx: (v: PlacementValues) => string;
  rentTx: (v: PlacementValues) => string;
  housed: (v: PlacementValues) => boolean;
  plu: (d: any, n: number) => string;
  putV: (kind: string, row: any, key: string, raw: string) => void;
  checkAll: (batch: any) => any;
  cnt: (batch: any) => { all: number; ready: number; fix: number; dup: number; chk: number; inc: number };
  readFiles: (files: File[], text: string) => Promise<any>;
  kindOf: (sheet: any, text: string) => string;
  sheetBatch: (sheets: any[], kind: string) => any;
  pdfBatch: (pdfs: any[]) => any;
  srcLab: (batch: any) => string;
  /** Draws the list of a chat batch into `el` and returns the label of its confirm button. */
  drawInto: (el: HTMLElement, batch: any) => string;
  /** The review: the drawer (PDF, placements) or the table (leads, participants). */
  open: (batch: any) => void;
  plBatch: (extra: Record<string, unknown>) => any;
  plForm: (batch?: any) => void;
  plEdit: (record: any) => void;
  plView: (records: any[], at: number, o?: { edit?: (record: any, at: number) => void; tab?: number }) => void;
  plRec: (v: PlacementValues, id: string) => PlacementListItem;
  /** The company details of a placement: the saved ones for a known host, the placement's own for a new one. */
  coOf: (v: PlacementValues) => Record<string, any> | undefined; // eslint-disable-line @typescript-eslint/no-explicit-any
  hostNew: (v: PlacementValues) => boolean;
  sponNew: (v: PlacementValues) => boolean;
  /** Keys of the company details. */
  COK: string[];
  /** Forgets the draft of an unfinished form. */
  reset: () => void;
  close: () => void;
}
