#!/usr/bin/env python3
"""Side panel of a school or major name (packages/mocks/data/sa-profiles__schools.json, __majors.json): the prototype fills it with sample student data
(`pvHtml`, kind `app`, for every row of `S.T.schools` / `S.T.majors`). Same card reading as extract-sa-profiles.py.
Run from the repo root:  python3 -I packages/mocks/scripts/extract-sa-catalog-peek.py"""
import json, pathlib, re
from playwright.sync_api import sync_playwright

repo = pathlib.Path(__file__).resolve().parents[3]
other = (repo / "packages/mocks/scripts/extract-sa-profiles.py").read_text()
ns = {"__file__": str(repo / "packages/mocks/scripts/extract-sa-profiles.py")}
exec(other.split("with sync_playwright() as p:")[0], ns)
src = repo / "packages/ds/scripts/ref/proto-offline.html"
JS = r"""key=>{const N=['Main Info','Application','Stages','Documents','Resume','Placements','Appointments','Payments','Visa Info','Flights info','Notes & Tasks','Activity Logs'];
 const T=h=>{const d=document.createElement('div');d.innerHTML=h;return d.innerText.replace(/\s+/g,' ').trim()};
 const rowsOf=h=>{const d=document.createElement('div');d.innerHTML=h;return [...d.querySelectorAll('.justify-between')].map(e=>[...e.children].map(c=>c.innerText.replace(/\s+/g,' ').trim()))};
 return S.T[key].map(r=>{
  S.pv.open=r.id;S.pv.kind='app';S.pv.key=key;S.pv.base=null;S.pv.alt=null;
  const d=document.createElement('div');d.innerHTML=pvHtml();
  const c={};for(const n of N){const h=pvSec(n,r,'app');c[n]={t:T(h),r:rowsOf(h)}}
  const a=document.createElement('div');a.innerHTML=pvSec('Application',r,'app');
  c.appx={rows:[...a.querySelectorAll(':scope > .justify-between')].map(e=>{const v=e.children[1];const p=v.querySelector('.pill');return [e.children[0].innerText.trim(),v.innerText.replace(/\s+/g,' ').trim(),p?p.className:'']}),list:[]};
  const s=document.createElement('div');s.innerHTML=pvSec('Stages',r,'app');c.stg=[...s.querySelectorAll('[title]')].map(e=>e.title);
  pxNotes(r);const nx=nextFu(r);
  return {id:r.id,name:r.name,head:d.querySelector('[data-pvbody] .card').innerText,appText:a.innerText.replace(/\s+/g,' ').trim(),email:r.email||'',phone:r.phone||'',assigned:r.assigned||'',partner:r.partner||'',program:r.program||'',stage:r.stage||'—',city:r.city||'',country:r.country||'',dst:'',
   notes:r.notes.map(n=>({t:n.t,by:n.by,at:n.at,role:n.role||undefined,sys:n.sys||undefined,fu:n.fu?{date:n.fu.date,channel:n.fu.ch,state:fuStat(n.fu)}:undefined})),
   next:nx?{date:nx.fu.date,channel:nx.fu.ch,state:fuStat(nx.fu)}:null, c}})}"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome"); pg = b.new_page(viewport={"width": 1512, "height": 982})
    pg.clock.install(time="2026-12-07T10:00:00+02:00")
    for key in ("schools", "majors"):
        pg.goto(src.as_uri() + "#knowledge-center"); pg.wait_for_timeout(2000); pg.evaluate("r=>{location.hash=r}", "sa/" + key); pg.wait_for_timeout(2500)
        rows = pg.evaluate(JS, key); res = {}
        for r in rows:
            c = ns["build"](r)
            st = c["stages"]
            if st["current"].startswith("Next stage"):  # no current stage: the card shows an empty value
                st["next"] = st["current"][len("Next stage"):]; st["current"] = ""
            c["name"] = r["name"]
            ph = re.search(r"Phone(\+[\d ]+?)\s*Gender", r["c"]["Main Info"]["t"])  # the card shows a sample number when the row has none
            if ph: c["phone"], c["appPhone"] = ph.group(1), r["phone"]
            pc = re.search(r"Assigned (\d+)\s*Applied (\d+)\s*Interested (\d+)", r["c"]["Placements"]["t"])
            if pc and "placement" not in c: c["placementCounts"] = dict(zip(("assigned", "applied", "interested"), map(int, pc.groups())))
            res[r["id"]] = {"h": {k: r[k] for k in ("name", "email", "phone", "assigned", "partner", "program", "stage")}, "c": c}
        f = repo / f"packages/mocks/data/sa-profiles__{key}.json"
        f.write_text(json.dumps({"rows": res}, separators=(",", ":"), ensure_ascii=False))
        print(key, len(res), round(f.stat().st_size / 1000), "KB")
