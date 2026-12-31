import { useState } from 'react';
import { clsx } from 'clsx';
import { Avatar } from '@/components/atoms/Avatar';
import { Icon } from '@/components/atoms/Icon';
import { IconButton } from '@/components/atoms/IconButton';
import { FollowUpChip, formatFollowUpDate } from '@/components/molecules/FollowUpChip';
import type { FollowUpNoteState } from '@/components/molecules/FollowUpChip';
import { NoteEditor } from '@/components/molecules/NoteEditor';
import { NoteRoleBadge } from '@/components/molecules/NoteRoleBadge';
import { Popover } from '@/components/molecules/Popover';
import { Toast } from '@/components/molecules/Toast';

/** A note of the popover (prototype `r.notes[]`). */
export interface NotesPopoverNote {
  /** Author. */
  by: string;
  /** Text. */
  text: string;
  /** Date as shown ("3 Dec 2026", "Just now"). */
  at: string;
  /** Written by the record's partner: read only, Partner badge. */
  role?: 'admin' | 'partner';
  /** System note: grey italic, no badge, no menu. */
  system?: boolean;
  /** Shows "· Edited". */
  edited?: boolean;
  /** Follow-up this note scheduled. */
  followUp?: { date: string; channel: string; state: FollowUpNoteState };
}

export interface NotesPopoverProps {
  /** Person the notes are about: "Notes · Omar Khaled". */
  name: string;
  /** What the notes are: lead / participant notes, a meeting's, or an interview's (interview notes have no follow-up). */
  kind?: 'notes' | 'meeting' | 'interview';
  /** The notes, newest first. */
  notes: NotesPopoverNote[];
  /** The signed-in admin: only their own notes can be edited. Default "Mohamed Saeed". */
  me?: string;
  /** Show every note instead of the newest 3 ("Show all (N)"). */
  showAll?: boolean;
  /** Row whose ⋮ menu is open at the start. */
  menuIndex?: number | null;
  /** Row being edited at the start. */
  editIndex?: number | null;
  /** Row waiting for "Delete this note?" at the start. */
  confirmIndex?: number | null;
  /** Follow-up chosen at the start: ISO date and channel (the blue chip replaces "+ Follow-up"). */
  followUp?: { date: string; channel?: string };
  /** The follow-up picker (Today / Tomorrow / Next week, date, channel) is open at the start. */
  pickerOpen?: boolean;
  /** Text typed in the editor at the start (HTML). */
  draft?: string;
  /** Message of a toast shown at the start (with Undo when `undo`). */
  toast?: string;
  /** The starting toast has Undo. */
  undo?: boolean;
  /** Expanded look (side drawer, `np-big`). The drawer's backdrop is not drawn. */
  big?: boolean;
  /** Save note pressed with text (and the chosen follow-up). */
  onSave?: (text: string, followUp?: { date: string; channel?: string }) => void;
  /** An edited note saved. */
  onEdit?: (index: number, text: string) => void;
  /** A note deleted (`keepFollowUp`: its follow-up stays as a system note). */
  onDelete?: (index: number, keepFollowUp: boolean) => void;
  /** Undo pressed after a delete or an edit. */
  onUndo?: () => void;
  /** Expand / Collapse. */
  onExpand?: () => void;
  /** Close (x). */
  onClose?: () => void;
  /** Toast drawn in the flow instead of fixed to the window (stories / docs). */
  inlineToast?: boolean;
  /** The cell it opens from: the panel is portalled and placed under it; Esc / a press outside calls `onClose`. */
  anchor?: HTMLElement | null;
}

const text = (html: string) => new DOMParser().parseFromString(html.replace(/<(br|\/div|\/p|\/li)>/gi, '\n'), 'text/html').body.textContent?.trim() ?? '';
const CHANNELS = ['WhatsApp', 'Call', 'Email'];
const addDays = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const TITLES = { notes: 'Notes', meeting: 'Meeting notes', interview: 'Interview notes' } as const;

const ExpandSvg = ({ big }: { big?: boolean }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={big ? 'M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7' : 'M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7'} />
  </svg>
);

/**
 * The notes pop-up of a record (prototype `notePop`): title with count, expand / close, the note editor, Save note (or "Save note + follow-up"),
 * the "+ Follow-up" button or its blue chip, the follow-up picker, and the newest 3 notes (Show all) with a ⋮ menu (Edit for your own, Delete),
 * the "Delete this note?" confirmation (with Keep follow-up / Delete both when the note has a follow-up), inline edit and the Undo toast.
 */
export function NotesPopover({
  name, kind = 'notes', notes, me = 'Mohamed Saeed', showAll = false, menuIndex = null, editIndex = null, confirmIndex = null, followUp, pickerOpen = false, draft = '', toast: t0, undo: u0 = false, big = false,
  onSave, onEdit, onDelete, onUndo, onExpand, onClose, inlineToast, anchor,
}: NotesPopoverProps) {
  const [list, setList] = useState(notes);
  const [all, setAll] = useState(showAll || big);
  const [menu, setMenu] = useState<number | null>(menuIndex);
  const [edit, setEdit] = useState<number | null>(editIndex);
  const [conf, setConf] = useState<number | null>(confirmIndex);
  const [html, setHtml] = useState(draft);
  const [editor, setEditor] = useState(0);
  const [fu, setFu] = useState<string | null>(followUp?.date ?? null);
  const [ch, setCh] = useState(followUp?.channel ?? '');
  const [pick, setPick] = useState(pickerOpen);
  const [msg, setMsg] = useState<{ text: string; undo?: () => void } | null>(t0 ? { text: t0, undo: u0 ? () => undefined : undefined } : null);
  const [editText, setEditText] = useState(editIndex != null ? notes[editIndex]?.text ?? '' : '');
  const interview = kind === 'interview';
  const rows = list.map((n, i) => [n, i] as const);
  const shown = all ? rows : rows.slice(0, 3);
  const firstI = shown[0]?.[1] ?? -1;
  const lastI = shown[shown.length - 1]?.[1] ?? -1;
  const presets: [string, number][] = [['Today', 0], ['Tomorrow', 1], ['Next week', 7]];
  const custom = !!fu && ![0, 1, 7].some((d) => addDays(d) === fu);

  const save = () => {
    const t = text(html);
    if (!t) { setMsg({ text: 'Write the note first' }); return; }
    const f = fu ? { date: fu, channel: ch || 'WhatsApp' } : undefined;
    setList([{ by: me, text: t, at: 'Just now', followUp: f ? { ...f, state: 'Upcoming' } : undefined }, ...list]);
    setHtml(''); setEditor(editor + 1); setFu(null); setCh(''); setPick(false);
    setMsg({ text: f ? `Note saved · follow-up ${formatFollowUpDate(f.date)}` : 'Note saved' });
    onSave?.(t, f);
  };
  const del = (i: number, keep: boolean) => {
    const n = list[i];
    const sys: NotesPopoverNote | null = keep && n.followUp ? { text: 'Follow-up kept from a deleted note', by: n.by, at: n.at, followUp: n.followUp, system: true } : null;
    setList((l) => [...l.slice(0, i), ...(sys ? [sys] : []), ...l.slice(i + 1)]); setMenu(null); setConf(null);
    setMsg({ text: 'Note deleted', undo: () => { setList((l) => [...l.slice(0, i), n, ...l.slice(i + (sys ? 1 : 0))]); onUndo?.(); } });
    onDelete?.(i, keep);
  };
  const saveEdit = (i: number) => {
    const v = editText.trim();
    if (!v) { setMsg({ text: 'A note can’t be empty' }); return; }
    const old = list[i];
    setList(list.map((n, k) => (k === i ? { ...n, text: v, edited: v !== n.text ? true : n.edited } : n))); setEdit(null);
    if (v !== old.text) setMsg({ text: 'Note updated', undo: () => { setList((l) => l.map((n, k) => (k === i ? old : n))); onUndo?.(); } });
    onEdit?.(i, v);
  };
  const choose = (date: string | null, channel: string | null) => {
    const f = date ?? fu; const c = channel ?? ch;
    if (date) setFu(date);
    if (channel) setCh(channel);
    if (f && c) setPick(false);
  };

  return (
    <>
      <Popover width={360} gap={4} flip anchor={anchor} onClose={anchor ? onClose : undefined} onMouseDown={(e) => { if (!(e.target as HTMLElement).closest('input,select,textarea,[contenteditable]')) e.preventDefault(); } /* prototype `notePop`: a press on a button keeps the focus in the editor, so its toolbar does not collapse and move the buttons */} className={clsx('np', big && 'np-big')} aria-label={`${TITLES[kind]} for ${name}`}>
        <div className={clsx('flex items-center justify-between px-4 pt-3 pb-2', big && 'border-b border-primary-100 !py-4')}>
          <span className={clsx(big ? 'text-base' : 'text-sm', 'font-semibold text-grey-1000')}>{TITLES[kind]} · {name}{list.length ? <span className="tab-n ml-1.5">{list.length}</span> : null}</span>
          <span className="flex items-center gap-1">
            <button type="button" className="iconbtn !w-8 !h-8 !rounded-lg" aria-label={big ? 'Collapse notes' : 'Expand notes'} data-tip={big ? 'Collapse' : 'Expand'} onClick={onExpand}><ExpandSvg big={big} /></button>
            <IconButton icon="v:x" iconSize={16} size="32" radius="lg" aria-label="Close notes" onClick={onClose} />
          </span>
        </div>
        <div className={clsx('px-4', big && 'pt-4')}>
          <NoteEditor key={editor} compact autoFocus label="Write a note" placeholder="Write a note… (⌘↵ to save)" value={html} onInput={setHtml} />
          <button type="button" className="btn btn-p h-10 w-full justify-center !text-sm whitespace-nowrap mt-2" onClick={save}>{fu && !interview ? 'Save note + follow-up' : 'Save note'}</button>
          {interview ? null : (
            <>
              {fu ? (
                <div className="np-fusel mt-2 h-9 w-full rounded-lg bg-primary-100 text-primary-1000 text-sm px-3 flex items-center gap-1.5">
                  <Icon name="v:calendar" size={14} />
                  <button type="button" className="flex-1 text-left truncate" aria-expanded={pick} aria-label="Change follow-up" onClick={() => setPick(!pick)}>Follow-up · {formatFollowUpDate(fu)}{ch ? ` · ${ch}` : ''}</button>
                  <button type="button" className="inline-flex w-6 h-6 items-center justify-center rounded-md hover:bg-white" aria-label="Remove follow-up" onClick={() => { setFu(null); setCh(''); setPick(false); }}><Icon name="v:x" size={12} /></button>
                </div>
              ) : (
                <button type="button" className="mt-2 h-9 w-full rounded-lg border border-dashed border-primary-300 text-sm text-primary-1000 hover:bg-primary-50" aria-expanded={pick} onClick={() => setPick(!pick)}>+ Follow-up</button>
              )}
              <div className={clsx('np-fu mt-2 rounded-xl border border-primary-200 p-2.5', !pick && 'hidden')}>
                <div className="text-xs text-grey-600 mb-1.5">Follow up</div>
                <div className="flex flex-wrap gap-1.5">
                  {presets.map(([l, d]) => {
                    const on = fu === addDays(d);
                    return <button key={l} type="button" className={clsx('h-8 px-2.5 rounded-lg border text-sm', on ? 'border-primary-1000 bg-primary-100 text-primary-1000 font-medium' : 'border-primary-200 hover:bg-primary-50')} aria-pressed={on} onClick={() => choose(addDays(d), null)}>{l}</button>;
                  })}
                  <input type="date" min={addDays(0)} value={custom ? fu ?? '' : ''} className={clsx('h-8 rounded-lg border px-2 text-sm', custom ? 'border-primary-1000 bg-primary-100' : 'border-primary-200')} aria-label="Pick a follow-up date" onChange={(e) => { if (e.target.value) choose(e.target.value, null); }} />
                </div>
                <div className="text-xs text-grey-600 mt-2.5 mb-1.5">Channel</div>
                <div className="flex gap-1.5">
                  {CHANNELS.map((c) => <button key={c} type="button" aria-pressed={ch === c} className={clsx('h-8 px-2.5 rounded-lg border text-sm', ch === c ? 'border-primary-1000 bg-primary-100 text-primary-1000 font-medium' : 'border-primary-200 hover:bg-primary-50')} onClick={() => choose(null, c)}>{c}</button>)}
                </div>
              </div>
            </>
          )}
        </div>
        <div className={clsx(big ? 'flex-1 overflow-y-auto' : 'mt-3 border-t border-primary-100 max-h-[240px] overflow-y-auto', 'px-4 py-2')}>
          {list.length ? (
            <>
              {shown.map(([n, i]) => {
                const mine = n.by === me;
                const ro = n.system || n.role === 'partner';
                return (
                  <div key={i} className="nrow relative flex gap-2.5 py-2">
                    <Avatar name={n.by} size={24} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-xs min-w-0">
                        <b className="font-medium text-grey-900 truncate min-w-0" data-tip={n.by}>{n.by}</b>
                        {n.system ? null : <NoteRoleBadge role={n.role ?? 'admin'} />}
                        <span className="text-grey-500 shrink-0 whitespace-nowrap">· {n.at}{n.edited ? ' · Edited' : ''}</span>
                        {ro ? null : (
                          <button type="button" className="nmore ml-auto w-6 h-6 rounded-md inline-flex items-center justify-center text-grey-600 hover:bg-primary-100" aria-haspopup="menu" aria-expanded={menu === i} aria-label="Note actions" onClick={() => { setMenu(menu === i ? null : i); setEdit(null); }}>
                            <Icon name="v:kebab" size={14} />
                          </button>
                        )}
                      </div>
                      {menu === i ? (
                        <div className={clsx('nmenu', i === lastI && i !== firstI && 'up')} role="menu">
                          {mine ? <button type="button" className="opt !h-8" role="menuitem" onClick={() => { setEdit(i); setEditText(n.text); setMenu(null); }}>Edit</button> : null}
                          <button type="button" className="opt !h-8 !text-red-600" role="menuitem" onClick={() => { setConf(i); setMenu(null); }}>Delete</button>
                        </div>
                      ) : null}
                      {conf === i ? (
                        <div className="nconf" role="alertdialog" aria-label="Delete this note?">
                          <div className="text-sm font-medium text-grey-1000">Delete this note?</div>
                          <div className="text-xs text-grey-600 mt-0.5">{n.followUp ? `It scheduled a follow-up on ${formatFollowUpDate(n.followUp.date)}. Delete that too, or keep it?` : 'You can undo right after.'}</div>
                          <div className="flex justify-end gap-2 mt-2">
                            <button type="button" className="fc-btn" onClick={() => setConf(null)}>Cancel</button>
                            {n.followUp ? <button type="button" className="fc-btn" onClick={() => del(i, true)}>Keep follow-up</button> : null}
                            <button type="button" className="fc-btn nred" onClick={() => del(i, false)}>{n.followUp ? 'Delete both' : 'Delete'}</button>
                          </div>
                        </div>
                      ) : null}
                      {edit === i ? (
                        <>
                          <textarea className="w-full mt-1 rounded-lg border border-primary-300 p-2 text-sm text-grey-900 focus:border-primary-1000 focus:ring-0" rows={3} aria-label="Edit note" value={editText} onChange={(e) => setEditText(e.target.value)} autoFocus />
                          <div className="flex justify-end gap-2 mt-1">
                            <button type="button" className="fc-btn" onClick={() => setEdit(null)}>Cancel</button>
                            <button type="button" className="fc-btn p" onClick={() => saveEdit(i)}>Save</button>
                          </div>
                        </>
                      ) : <div className={clsx('text-sm mt-0.5 np-t', n.system ? 'text-grey-600 italic' : 'text-grey-900')}>{n.text}</div>}
                      {n.followUp ? <div className="mt-1"><FollowUpChip date={n.followUp.date} channel={n.followUp.channel} state={n.followUp.state} /></div> : null}
                    </div>
                  </div>
                );
              })}
              {list.length > 3 && !all ? <button type="button" className="text-sm font-medium text-primary-1000 py-1" onClick={() => setAll(true)}>Show all ({list.length})</button> : null}
            </>
          ) : <div className="py-2 text-xs text-grey-500">No notes yet</div>}
        </div>
      </Popover>
      {msg ? <Toast message={msg.text} onUndo={msg.undo} inline={inlineToast} autoClose={!inlineToast} onClose={() => setMsg(null)} /> : null}
    </>
  );
}
