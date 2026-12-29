#!/usr/bin/env python3
"""Study Abroad Tracker records (packages/mocks/data/sa-tracker__<program>.json), one file per program: every university application of the prototype's
`S.T.saSch` after its seeding (10-stage model), with the few values the cells take from other records (the student's program documents, application
percentage and tip, commission plan, flights, Refund column). The app builds the tabs, columns and cells from these records
(apps/crm/src/features/study-abroad/tracker). Dates frozen at 7 Dec 2026.
Run from the repo root:  python3 -I packages/mocks/scripts/extract-sa-tracker.py"""
import json, pathlib, re
from playwright.sync_api import sync_playwright

repo = pathlib.Path(__file__).resolve().parents[3]
src = repo / "packages/ds/scripts/ref/proto-offline.html"
slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")

JS = r"""prog=>{
 S.sa.prog=prog;for(const t of ['All','Shortlist','Preparing','Offer','Deposit','Final Offer','Visa','Flight','Commission','Completed','Exited']){S.saT.wp=0;S.saT.tab=t;render()}
 const docs=window.saDocCols().map(c=>c.k.slice(3));
 const L=S.T.saSch.filter(r=>r.program===prog);
 const txt=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent.replace(/\s+/g,' ').trim()};
 const rows=L.map(r=>{
  window.saDocCols().forEach(c=>c.r(r));
  const a=S.T.saApps.find(x=>x.name===r.name&&x.program===r.program);
  const o={...r};delete o._hist;
  if(a){o.studentId=a.id;o.docs=a.docs||{}}
  o.appPct=window.saAppPct?.(r)??0;
  const ap=window.saApStOf(r);o.apTip=window.APF?window.APF.tip(ap,r):ap;
  if(window.saPlanOf){const p=window.saPlanOf(r);o.plan=p;o.planTxt=window.saPlanTxt(r)}
  if(typeof flOf==='function'&&(r.stg==='Flight'||r.fl||['Accommodation','Join'].includes(r.stg))){const f=flOf(r);if(f&&(f.arr||f.ret))o.flights=f}
  if(r.pst==='Exited'&&window.REF){const h=window.REF.col.r(r);const d=document.createElement('div');d.innerHTML=h;o.refCell={t:txt(h),title:d.firstElementChild?.getAttribute('title')||'',html:h.replace(/<svg[\s\S]*?<\/svg>/g,'')}}
  if(r.pst==='Exited')o.archOk=window.saArchOk?!!window.saArchOk(r):false;
  return o});
 return {program:prog,docs,hidden:S.saHide[prog]||[],rows}}"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome"); pg = b.new_page(viewport={"width": 1512, "height": 982})
    pg.clock.install(time="2026-12-07T10:00:00+02:00")
    pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith("file:") else r.abort())
    pg.goto(src.as_uri() + "#sa/tracker"); pg.wait_for_timeout(3500); pg.clock.run_for(3000)
    for prog in [x for x in pg.evaluate("()=>SA_PROGS") if x != "All programs"]:
        out = pg.evaluate(JS, prog)
        f = repo / f"packages/mocks/data/sa-tracker__{slug(prog)}.json"
        f.write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))
        print(prog, len(out["rows"]), round(f.stat().st_size / 1000), "KB")
    (repo / "packages/mocks/data/sa-tracker__all-programs.json").unlink(missing_ok=True)
    b.close()
