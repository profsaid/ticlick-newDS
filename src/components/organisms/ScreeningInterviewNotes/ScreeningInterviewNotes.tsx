import { useState } from 'react';
import { Avatar } from '@/components/atoms/Avatar';
import { Icon } from '@/components/atoms/Icon';
import { IconButton } from '@/components/atoms/IconButton';
import { NoteEditor } from '@/components/molecules/NoteEditor';
import { NoteRoleBadge } from '@/components/molecules/NoteRoleBadge';
import { Popover } from '@/components/molecules/Popover';
import { Toast } from '@/components/molecules/Toast';

/** One interview note (prototype `r.notes[]` of an interview). */
export interface InterviewNoteItem {
  /** Author. */
  by: string;
  /** Text. */
  text: string;
  /** Time as shown ("Just now", "26 Nov 2026"). */
  at: string;
  /** Written by the record's partner: read only, Partner badge. */
  role?: 'admin' | 'partner';
  /** System note: grey italic, no badge, no menu. */
  system?: boolean;
  /** Shows "· Edited". */
  edited?: boolean;
}

export interface ScreeningInterviewNotesProps {
  /** Participant name: "Interview notes · Omar Khaled". */
  name: string;
  /** The notes, newest first. */
  notes: InterviewNoteItem[];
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
  /** Text typed in the editor at the start (HTML). */
  draft?: string;
  /** Message of a toast shown at the start (with Undo when `undo`). */
  toast?: string;
  /** The starting toast has Undo. */
  undo?: boolean;
  /** Save note pressed with text. */
  onSave?: (text: string) => void;
  /** An edited note saved. */
  onEdit?: (index: number, text: string) => void;
  /** A note deleted. */
  onDelete?: (index: number) => void;
  /** Undo pressed after a delete or an edit. */
  onUndo?: () => void;
  /** Expand (side drawer). */
  onExpand?: () => void;
  /** Close (x). */
  onClose?: () => void;
  /** Toast drawn in the flow instead of fixed to the window (stories / docs). */
  inlineToast?: boolean;
}

const text = (html: string) => new DOMParser().parseFromString(html.replace(/<(br|\/div|\/p|\/li)>/gi, '\n'), 'text/html').body.textContent?.trim() ?? '';

/** The per-interview "Interview notes" pop-up (prototype `notePop` for a screening interview, `r._si`): editor with Save note, the newest 3 notes (Show all), ⋮ menu (Edit for your own notes, Delete), the "Delete this note?" confirmation, inline edit with Save / Cancel, and the Undo toast after a delete or an edit. Interview notes have no follow-up. */
export function ScreeningInterviewNotes({
  name, notes, me = 'Mohamed Saeed', showAll = false, menuIndex = null, editIndex = null, confirmIndex = null, draft = '', toast: t0, undo: u0 = false,
  onSave, onEdit, onDelete, onUndo, onExpand, onClose, inlineToast,
}: ScreeningInterviewNotesProps) {
  const [list, setList] = useState(notes);
  const [all, setAll] = useState(showAll);
  const [menu, setMenu] = useState<number | null>(menuIndex);
  const [edit, setEdit] = useState<number | null>(editIndex);
  const [conf, setConf] = useState<number | null>(confirmIndex);
  const [html, setHtml] = useState(draft);
  const [editor, setEditor] = useState(0);
  const [msg, setMsg] = useState<{ text: string; undo?: () => void } | null>(t0 ? { text: t0, undo: u0 ? () => undefined : undefined } : null);
  const [editText, setEditText] = useState(editIndex != null ? notes[editIndex]?.text ?? '' : '');

  const shown = (all ? list.map((n, i) => [n, i] as const) : list.map((n, i) => [n, i] as const).slice(0, 3));
  const firstI = shown[0]?.[1] ?? -1;
  const lastI = shown[shown.length - 1]?.[1] ?? -1;

  const save = () => {
    const t = text(html);
    if (!t) { setMsg({ text: 'Write the note first' }); return; }
    setList([{ by: me, text: t, at: 'Just now' }, ...list]); setHtml(''); setEditor(editor + 1);
    setMsg({ text: 'Note saved' }); onSave?.(t);
  };
  const del = (i: number) => {
    const n = list[i];
    setList(list.filter((_, k) => k !== i)); setMenu(null); setConf(null);
    setMsg({ text: 'Note deleted', undo: () => { setList((l) => [...l.slice(0, i), n, ...l.slice(i)]); onUndo?.(); } });
    onDelete?.(i);
  };
  const saveEdit = (i: number) => {
    const v = editText.trim();
    if (!v) { setMsg({ text: 'A note can’t be empty' }); return; }
    const old = list[i];
    setList(list.map((n, k) => (k === i ? { ...n, text: v, edited: v !== n.text ? true : n.edited } : n))); setEdit(null);
    if (v !== old.text) setMsg({ text: 'Note updated', undo: () => { setList((l) => l.map((n, k) => (k === i ? old : n))); onUndo?.(); } });
    onEdit?.(i, v);
  };

  return (
    <>
      <Popover width={360} className="np" aria-label={`Interview notes for ${name}`}>
        <div className="flex items-center justify-between px-4 pt-3 pb-2">
          <span className="text-sm font-semibold text-grey-1000">Interview notes · {name}{list.length ? <span className="tab-n ml-1.5">{list.length}</span> : null}</span>
          <span className="flex items-center gap-1">
            <button type="button" className="iconbtn !w-8 !h-8 !rounded-lg" aria-label="Expand notes" data-tip="Expand" onClick={onExpand}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" /></svg>
            </button>
            <IconButton icon="p:x" iconSize={16} size="32" radius="lg" aria-label="Close notes" onClick={onClose} />
          </span>
        </div>
        <div className="px-4">
          <NoteEditor key={editor} compact label="Write a note" placeholder="Write a note… (⌘↵ to save)" value={html} onInput={setHtml} />
          <button type="button" className="btn btn-p h-10 w-full justify-center !text-sm whitespace-nowrap mt-2" onClick={save}>Save note</button>
        </div>
        <div className="mt-3 border-t border-primary-100 max-h-[240px] overflow-y-auto px-4 py-2">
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
                        <div className={`nmenu ${i === lastI && i !== firstI ? 'up' : ''}`} role="menu">
                          {mine ? <button type="button" className="opt !h-8" role="menuitem" onClick={() => { setEdit(i); setEditText(n.text); setMenu(null); }}>Edit</button> : null}
                          <button type="button" className="opt !h-8 !text-red-600" role="menuitem" onClick={() => { setConf(i); setMenu(null); }}>Delete</button>
                        </div>
                      ) : null}
                      {conf === i ? (
                        <div className="nconf" role="alertdialog" aria-label="Delete this note?">
                          <div className="text-sm font-medium text-grey-1000">Delete this note?</div>
                          <div className="text-xs text-grey-600 mt-0.5">You can undo right after.</div>
                          <div className="flex justify-end gap-2 mt-2">
                            <button type="button" className="fc-btn" onClick={() => setConf(null)}>Cancel</button>
                            <button type="button" className="fc-btn nred" onClick={() => del(i)}>Delete</button>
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
                      ) : <div className={`text-sm ${n.system ? 'text-grey-600 italic' : 'text-grey-900'} mt-0.5 np-t`}>{n.text}</div>}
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
