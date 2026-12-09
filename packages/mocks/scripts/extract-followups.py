#!/usr/bin/env python3
"""Full Follow-ups sample data (packages/mocks/data/followups.json): the prototype's 800 follow-ups (700 unresolved, 100 resolved) with the fields the table shows.
Relative dates are frozen at 7 Dec 2026, the day sample__followups was taken, so the first 25 unresolved rows (by follow-up date) equal sample__followups.
Run from the repo root:  python3 -I packages/mocks/scripts/extract-followups.py"""
import json, pathlib
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parents[3]
src = root / "packages/ds/scripts/ref/proto-offline.html"
out = root / "packages/mocks/data/followups.json"
JS = """()=>{pgFollow();const T=uaAdd(0);
 return S.T.follow.map(r=>{const n=pxNotes(r),ll=n[0],d=fuDotOf(r);
  return {id:r.id,name:r.name,code:'LEV-'+r.id.slice(2),ref:r.code,email:r.email,phone:r.phone,assigned:r.assigned||'',program:r.program,lstatus:r.lstatus,
   ln:n.length,lnLatest:ll?{at:fcFmtDate(ll.on),by:ll.by}:null,
   lnFollow:d?{kind:d.c==='red'?'overdue':(d.t.startsWith('Follow-up due today')?'today':'upcoming'),date:d.t.split(' · ')[1]}:null,
   fst:r.resolved?'Resolved':fuState(r.fdate),mn:mnNotes(r).length,src:leadSrc(r),rank:r.rank,labels:rowLabels(r),created:fcFmtDate(createdOf(r)),
   upd:typeof r.upd==='string'?r.upd:String(updOf(r).upd),fdate:fcFmtDate(r.fdate),fdateIso:r.fdate,channel:r.channel,
   resolved:!!r.resolved,resolvedBy:r.resolvedBy&&r.resolvedBy!=='—'?r.resolvedBy:'',resolvedAt:r.resolvedAt&&r.resolvedAt!=='—'?fcFmtDate(r.resolvedAt):'',resolvedAtIso:r.resolvedAt&&r.resolvedAt!=='—'?r.resolvedAt:''}})}"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1440, "height": 900})
    pg.clock.install(time="2026-12-07T10:00:00+02:00"); pg.goto(src.as_uri()); pg.wait_for_timeout(4000)
    rows = pg.evaluate(JS); b.close()
out.write_text(json.dumps(rows, separators=(",", ":"), ensure_ascii=False))
print(len(rows), "follow-ups,", sum(1 for r in rows if r["resolved"]), "resolved")
