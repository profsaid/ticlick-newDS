#!/usr/bin/env python3
"""Study Abroad application review data (packages/mocks/data/sa-review__apps.json): for every record of `S.T.saApps` (SA…) what the review peek (`saPeek`) shows:
the school applications under it (`saAppsOf`), the shared answers (`saAns`), the document statuses (`saDocsSeed`) and who decided / why. Relative dates frozen at 7 Dec 2026.
Run from the repo root:  python3 -I packages/mocks/scripts/extract-sa-review.py"""
import json, pathlib
from playwright.sync_api import sync_playwright

repo = pathlib.Path(__file__).resolve().parents[3]
src = repo / "packages/ds/scripts/ref/proto-offline.html"
JS = r"""()=>S.T.saApps.map(r=>{const L=saAppsOf(r),A=saAns(r),D=saDocsSeed(r);
 return {id:r.id,status:r.status,code:r.code||'',enrolled:r.enrolled||'',by:r.reviewBy||'',at:r.reviewAt||'',why:r.rejWhy||'',
  L:L.map(u=>({id:u.id,major:u.major,school:u.school,country:SA_DATA?.c?.[u.cc]||u.cc,level:u.level,status:u.status,wait:!!u._await,intake:u.intake,ch:u.ch,fee:u.fee||''})),
  A:[['Main Information',A.main,'Core'],['Education',A.edu,'Core'],['English test',A.eng,'Core'],['Program questions',A.prog,'Program']],
  D:DOCS_P.map(d=>[d,(D[d].s==='Not uploaded'&&D[d].rem)?'Notified':D[d].s])}})"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1512, "height": 982})
    pg.clock.install(time="2026-12-07T10:00:00+02:00")
    pg.goto(src.as_uri() + "#sa/applications"); pg.wait_for_timeout(3500)
    res = {}
    for r in pg.evaluate(JS):
        res[r.pop("id")] = r
    f = repo / "packages/mocks/data/sa-review__apps.json"
    f.write_text(json.dumps({"rows": res}, separators=(",", ":"), ensure_ascii=False))
    k = next(iter(res)); print(len(res), round(f.stat().st_size / 1000), "KB"); print(json.dumps(res[k], ensure_ascii=False)[:900])
    b.close()
