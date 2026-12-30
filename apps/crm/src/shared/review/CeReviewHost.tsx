/**
 * Cultural Exchange application review (29 Dec, note 48): the Study Abroad review page, adapted — sample answers by section built from the record,
 * comments per section, Return (with a comment) / Return to partner / Approve change the application status (table and side profile), with Undo.
 */
import { clsx } from 'clsx';
import { Tooltip } from '@/components/atoms/Tooltip';
import { useResource, type ResourceKey } from '@crm/data';
import { editPax, restorePax, usePaxEdits, paxEditNow } from '@crm/shared/status/paxEdits';
import { plToast } from '@crm/shared/placements/status';
import { ReviewPage, type ReviewComment, type ReviewSection } from './ReviewPage';
import { ceAnswers, ceComments, closeCeReview, setCeAnswers, setCeComments, useCeReview, type CeReviewRequest } from './ceStore';

interface Rv { gender: string; nat: string; eng: string; start: string; end: string; appSt: string }
interface Head { name: string; email: string; phone: string; partner: string; program: string }
interface File { rows: Record<string, { rv: Rv; h: Head }> }

const SECTIONS = [['Personal information', 'main'], ['Education', 'edu'], ['English level', 'eng'], ['Program questions', 'prog']] as const;
const PILL: Record<string, string> = { 'Waiting screening': 'bg-grey-100 text-grey-700', 'In progress': 'bg-primary-100 text-primary-1000', 'Under review': 'bg-orange-100 text-orange-700', Returned: 'bg-red-100 text-red-700', 'Approved by partner': 'bg-blue-100 text-blue-700', 'Returned to partner': 'bg-yellow-100 text-yellow-800', Approved: 'bg-green-100 text-green-700' };
const pick = (a: string[], n: number) => a[n % a.length];
const partnerOf = (p: string) => (p && p !== '—' ? p : '');

function answersOf(id: string, h: Head, r: Rv, st: string, edited: Record<string, string>): ReviewSection[] {
  const n = +id.replace(/\D/g, '') || 0;
  const base: Record<string, [string, string][]> = {
    main: [['Full Name', h.name], ['Email', h.email], ['Phone Number', h.phone], ['Date of Birth', pick(['12 Mar 2004', '02 Aug 2003', '21 Jan 2005', '09 Nov 2002'], n)], ['Gender', r.gender || (n % 2 ? 'Female' : 'Male')], ['Nationality', r.nat || 'Egypt']],
    edu: [['University', pick(['Cairo University', 'Ain Shams University', 'Alexandria University', 'Mansoura University'], n)], ['Faculty / Major', pick(['Commerce', 'Engineering', 'Tourism & Hotels', 'Languages'], n)], ['Study year', pick(['2nd year', '3rd year', '4th year'], n)], ['Expected graduation', String(2027 + (n % 3))]],
    eng: [['English level', r.eng && r.eng !== '—' ? r.eng : pick(['Intermediate', 'Upper Intermediate', 'Advanced'], n)], ['English test', pick(['IELTS Academic', 'TOEFL iBT', 'Duolingo', 'Not taken yet'], n)], ['Score', pick(['6.5', '92', '115', '—'], n)]],
    prog: [['Why do you want to join this program?', 'To improve my English, earn money for my studies and live the American culture for a summer.'], ['Have you travelled to the US before?', n % 5 === 2 ? 'Yes — 2025' : 'No'], ['Preferred job type', pick(['Food & beverage', 'Lifeguard', 'Housekeeping', 'Amusement park'], n)], ['Available from', r.start || '01 Jun 2027'], ['Available until', r.end || '30 Sep 2027'], ["Do you have a driver's license?", n % 3 ? 'No' : 'Yes']],
  };
  const unfinished = st === 'In progress' || st === 'Waiting screening';
  return SECTIONS.map(([title, k], si) => ({ k, title, qs: base[k].map(([q, v], qi) => {
    const key = `${k}:${qi}`;
    const val = key in edited ? edited[key] : unfinished && !(k === 'main' && qi < 3) && (si * 5 + qi + n) % 3 === 0 ? '' : v;
    return { key, q, val };
  }) }));
}

export function CeReviewHost() {
  const req = useCeReview();
  return req ? <CeReview key={`${req.program}|${req.id}`} req={req} /> : null;
}

function CeReview({ req: { program, id } }: { req: CeReviewRequest }) {
  const slug = program.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const pax = useResource(`ce-profiles__${slug}` as ResourceKey);
  const apps = useResource(`ce-app-profiles__${slug}` as ResourceKey);
  const edit = usePaxEdits(program)[id];
  const rec = (pax.data as unknown as File | undefined)?.rows[id] ?? (apps.data as unknown as File | undefined)?.rows[id];
  if (!rec) return null;
  const k = `${program}|${id}`;
  const h: Head = { ...rec.h, name: rec.h.name, email: edit?.email ?? rec.h.email, phone: edit?.phone ?? rec.h.phone, partner: partnerOf(edit?.partner ?? rec.h.partner) };
  const rv: Rv = { ...rec.rv, gender: edit?.gender ?? rec.rv.gender, eng: edit?.english ?? rec.rv.eng };
  const st = edit?.appStatus ?? rec.rv.appSt;
  const comments = ceComments(k, () => (st === 'Returned' ? [{ id: `c${id}`, key: 'edu', text: 'Please add your expected graduation year as on your university letter.', notify: true, by: 'Saeed Gamal', at: twoDaysAgo(), resolved: false }] : []));
  const setStatus = (v: string) => editPax(program, id, { appStatus: v, appAt: 'Just now' });
  const set = (v: string) => { const prev = setStatus(v); plToast(`${h.name}: application ${v.toLowerCase()}`, () => restorePax(program, id, prev)); };
  /* a comment returns the application */
  const addComment = (c: ReviewComment) => {
    const was = paxEditNow(program, id)?.appStatus ?? rec.rv.appSt;
    setCeComments(k, [...ceComments(k, () => []), c]);
    const prev = setStatus('Returned');
    plToast(was === 'Returned' ? 'Comment added · status stays Returned' : `Comment added · application returned${c.notify ? ' · participant notified' : ''}`,
      () => { setCeComments(k, ceComments(k, () => []).filter((x) => x.id !== c.id)); restorePax(program, id, prev); });
  };
  const save = (draft: Record<string, string>) => {
    const prev = ceAnswers(k);
    setCeAnswers(k, { ...prev, ...draft });
    editPax(program, id, { saved: true }) /* Undo takes the answers back, not the "Last update" line, as the prototype does */;
    plToast('Changes saved', () => setCeAnswers(k, prev));
  };
  const btn = 'btn h-12 px-5 xl:px-6';
  return (
    <ReviewPage name={h.name} sub={`${h.program || 'Program'} · ${h.partner ? `Partner: ${h.partner}` : 'No partner'}`}
      pill={<span className={clsx('pill !h-7', PILL[st] ?? 'bg-grey-100 text-grey-700')}>{st}</span>}
      data={(draft) => answersOf(id, h, rv, st, { ...ceAnswers(k), ...draft })}
      comments={comments} setComments={(c) => setCeComments(k, c)} onAddComment={addComment} onSave={save} onClose={closeCeReview}
      footer={({ askComment }) => (
        <>
          <Tooltip content="Add a comment and send it back to the participant"><button type="button" className={`${btn} !bg-red-100 !text-red-600 !border-red-100`} onClick={askComment}>Return</button></Tooltip>
          {h.partner ? <Tooltip content={`${h.partner} reviews it again`}><button type="button" className={`${btn} !bg-yellow-100 !text-yellow-800 !border-yellow-100`} disabled={st === 'Returned to partner'} onClick={() => { closeCeReview(); set('Returned to partner'); }}>Return to partner</button></Tooltip> : null}
          <button type="button" className="btn h-12 px-5 xl:px-8 !bg-green-100 !text-green-700 !border-green-100" disabled={st === 'Approved'} onClick={() => { closeCeReview(); set('Approved'); }}>Approve</button>
        </>
      )} />
  );
}

const twoDaysAgo = () => { const d = new Date(); d.setDate(d.getDate() - 2); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
