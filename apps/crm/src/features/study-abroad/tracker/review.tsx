/**
 * Review Application (prototype `saReview`, 15 Dec): the student's application full screen — the sections with n/m and their state on the left, the
 * questions of the open section on the right (editable), comments per section ("Notify the student"), Save Changes · Reject · Approve.
 * A new comment returns the application (status Fixing).
 */
import { ReviewPage } from '@crm/shared/review/ReviewPage';
import { apply } from './apply';
import type { Acts } from './columns';
import type { DialogState } from './dialogs';
import { answersOf, answerStat, commentsOf, editsOf, setComments, setEdits, useReviewVersion, type Comment, type Person } from './people';
import { prepReady, statusLabel, type TrackerFile } from './model';
import { Word } from './side';
import { change, stageToast } from './store';

export function ReviewApplication({ program, file, people, id, comments, acts, onDialog, onClose }: {
  program: string; file: TrackerFile; people: Record<string, Person>; id: string; comments?: boolean; acts: Acts; onDialog: (s: DialogState) => void; onClose: () => void;
}) {
  useReviewVersion();
  const r = file.rows.find((x) => x.id === id);
  const person = r?.studentId ? people[r.studentId] : undefined;
  if (!r || !person) return null;
  const word = statusLabel(r, file.docs);

  /* a comment returns the application */
  const addComment = (c: Comment) => {
    const was = r.ss, before = { ...r };
    setComments(r, [...commentsOf(r), c]);
    const undo = change(program, r.id, { ss: 'Fixing', fixNote: c.text, upd: 'Just now' });
    stageToast(program, was === 'Fixing' ? 'Comment added · status stays Fixing' : `Comment added · status changed to Fixing${c.notify ? ' · student notified' : ''}`,
      () => { setComments(r, commentsOf(r).filter((x) => x.id !== c.id)); undo(); }, [before]);
  };
  const save = (draft: Record<string, string>) => {
    const sid = r.studentId!, prev = editsOf(sid);
    const next = { ...prev, ...draft };
    setEdits(sid, next);
    const pct = answerStat(answersOf({ ...r }, person)).pct;
    apply(program, r, { appPct: pct, upd: 'Just now' }, 'Changes saved');
  };

  return (
    <ReviewPage name={r.name} sub={`${r.major} · ${r.school}`} pill={word ? <Word text={word} /> : <span className="text-grey-500">—</span>} data={(draft) => answersOf(r, person, draft)}
      comments={commentsOf(r)} setComments={(c) => setComments(r, c)} onAddComment={addComment} onSave={save} showComments={comments} onClose={onClose}
      footer={() => (
        <>
          <button type="button" className="btn h-12 px-5 xl:px-8 !bg-red-100 !text-red-600 !border-red-100" onClick={() => { onClose(); onDialog({ kind: 'exit', id: r.id }); }}>Reject</button>
          <button type="button" className="btn h-12 px-5 xl:px-8 !bg-green-100 !text-green-700 !border-green-100" onClick={() => { onClose(); if (prepReady(r, file.docs).ok) acts.step(r, 'approve'); else onDialog({ kind: 'anyway', id: r.id }); }}>Approve</button>
        </>
      )} />
  );
}
