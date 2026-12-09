#!/usr/bin/env python3
"""Study Abroad school-application side-profile data (packages/mocks/data/sa-profiles__sch.json): for every record of `S.T.saSch` (SS…, the rows of sa/school-applications) the header fields
and the four cards of the prototype's kind `sch` drawer (Application, School, Notes, Logs), as read from `pvSec(name, r, 'sch')`. Relative dates frozen at 7 Dec 2026.
Run from the repo root:  python3 -I packages/mocks/scripts/extract-sa-sch-profiles.py"""
import json, pathlib, re
from playwright.sync_api import sync_playwright

repo = pathlib.Path(__file__).resolve().parents[3]
src = repo / "packages/ds/scripts/ref/proto-offline.html"
JS = r"""()=>{
 const T=h=>{const d=document.createElement('div');d.innerHTML=h;return d.innerText.replace(/\s+/g,' ').trim()};
 const app=h=>{const d=document.createElement('div');d.innerHTML=h;const v=d.querySelectorAll(':scope > .justify-between > span:nth-child(2)');
  const pill=d.querySelector('.pill'),sub=pill.parentElement.querySelector('.sub2'),dl=d.querySelectorAll(':scope > .py-1:not(.justify-between)')[1],cell=dl.querySelector('.cell'),dsub=dl.querySelector('.sub2'),btn=d.querySelector('[data-act=uaNext]');
  return {program:v[0].innerText.trim(),intake:v[1].innerText.trim(),status:pill.innerText.trim(),cls:pill.className,detail:sub?sub.innerText.trim():'',
   deadline:cell?{v:cell.innerText.trim(),cls:cell.className,sub:dsub.innerText.trim()}:null,next:btn.innerText.trim(),primary:btn.className.includes('btn-p')}};
 const rows=h=>{const d=document.createElement('div');d.innerHTML=h;return [...d.querySelectorAll('.justify-between')].map(e=>[...e.children].map(c=>c.innerText.replace(/\s+/g,' ').trim()))};
 return S.T.saSch.map(r=>{
  S.pv.open=r.id;S.pv.kind='sch';S.pv.key='saSch';S.pv.base=null;S.pv.alt=null;
  pxNotes(r);const nx=nextFu(r);
  return {id:r.id,name:r.name,code:r.code,email:r.email||'',phone:r.phone||'',assigned:r.assigned||'',major:r.major,school:r.school,
   a:app(pvSec('Application',r,'sch')),s:rows(pvSec('School',r,'sch')||pvBody2('School',r)),nt:T(pvSec('Notes',r,'sch')||pvBody2('Notes',r)),lg:T(pvSec('Logs',r,'sch')||pvBody2('Logs',r)),
   notes:r.notes.map(n=>({t:n.t,by:n.by,at:n.at,role:n.role||undefined,sys:n.sys||undefined,fu:n.fu?{date:n.fu.date,channel:n.fu.ch,state:fuStat(n.fu)}:undefined})),
   next:nx?{date:nx.fu.date,channel:nx.fu.ch,state:fuStat(nx.fu)}:null}})}"""

with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1512, "height": 982})
    pg.clock.install(time="2026-12-07T10:00:00+02:00")
    pg.goto(src.as_uri() + "#sa/school-applications"); pg.wait_for_timeout(3500)
    res = {}
    for r in pg.evaluate(JS):
        tk = re.search(r"Open tasks(.+)$", r["nt"])
        res[r["id"]] = {
            "h": {k: r[k] for k in ("name", "code", "email", "phone", "assigned", "major", "school")},
            "a": r["a"],
            "s": {lab: val for lab, val in r["s"]},
            "notes": {"notes": r["notes"], "openTasks": tk.group(1).strip() if tk else "None", **({"next": r["next"]} if r["next"] else {})},
            "logs": [[a.strip(), w] for a, w in re.findall(r"(.+?)(Today|\d+d ago)", r["lg"])],
        }
    f = repo / "packages/mocks/data/sa-profiles__sch.json"
    f.write_text(json.dumps({"rows": res}, separators=(",", ":"), ensure_ascii=False))
    ks = next(iter(res)); print(len(res), round(f.stat().st_size / 1000), "KB"); print(json.dumps(res[ks])[:700])
    b.close()
