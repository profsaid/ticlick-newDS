#!/usr/bin/env python3
"""Full Leads sample data (packages/mocks/data/leads.json) from the offline prototype copy, with the fields the Leads table shows.
The prototype's relative dates (created, last update, notes) are frozen at 7 Dec 2026, the day sample__leads was taken, so the first 25 active rows equal sample__leads.
Run from the repo root:  python3 -I packages/mocks/scripts/extract-leads.py"""
import json, pathlib
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parents[3]
src = root / "packages/ds/scripts/ref/proto-offline.html"
out = root / "packages/mocks/data/leads.json"
JS = """()=>(S.leads||[]).map(r=>{const n=pxNotes(r),ll=n[0];
 return {id:r.id,name:r.name,code:r.code,email:r.email,dup:!!r.dup,archived:!!r.archived,assigned:r.assigned||'',status:lv(r,'status')||r.status||'',rank:r.rank||'',
  prog:lv(r,'prog')||[],labels:rowLabels(r),f:r.f,progs:r.progs||[],src:leadSrc(r),created:createdOf(r),upd:String(updOf(r).upd),
  ln:n.length,mn:mnNotes(r).length,lnLatest:ll?{t:ll.t,by:ll.by,on:ll.on,at:fcFmtDate(ll.on),...(ll.role?{role:ll.role}:{}),...(ll.fu?{fu:ll.fu}:{})}:null,ref:refOf(r),si:r.si?{time:r.si.time}:null,
  nfu:n.filter(x=>x.fu&&!x.fu.done).map(x=>x.fu.date).sort()[0]||''}})"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1440, "height": 900})
    pg.clock.install(time="2026-12-07T10:00:00+02:00"); pg.goto(src.as_uri()); pg.wait_for_timeout(4000)
    rows = pg.evaluate(JS); b.close()
out.write_text(json.dumps(rows, separators=(",", ":"), ensure_ascii=False))
print(len(rows), "leads,", sum(1 for r in rows if not r["archived"]), "active")
