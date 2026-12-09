#!/usr/bin/env python3
"""Lead side-profile data (packages/mocks/data/lead-profiles.json): for every record of `S.leads` and of the Follow-ups table (`S.T.follow`), the header fields and the `LeadCardsData` the prototype's
`pvSec(name, r, 'lead')` shows. Relative dates frozen at 7 Dec 2026. Run from the repo root:  python3 -I packages/mocks/scripts/extract-lead-profiles.py"""
import json, pathlib, re
from playwright.sync_api import sync_playwright

repo = pathlib.Path(__file__).resolve().parents[3]
src = repo / "packages/ds/scripts/ref/proto-offline.html"
JS = r"""()=>{const N=['Application','Activity Logs','Notes & Tasks'];const pills=(n,r)=>{const d=document.createElement('div');d.innerHTML=pvSec(n,r,'lead');return [...d.querySelectorAll('.fc-pill')].map(e=>e.getAttribute('data-tip')||e.innerText.replace(/\s+/g,' ').trim())};
 const T=h=>{const d=document.createElement('div');d.innerHTML=h;return d.innerText.replace(/\s+/g,' ').trim()};
 return [...S.leads,...S.T.follow].map(r=>{const D=leadData(r);fcSeed(r);siSeed(r);pxNotes(r);const nx=nextFu(r);const c={};for(const n of N)c[n]=T(pvSec(n,r,'lead'));
  const si=r.si&&r.si.type?r.si:null;
  return {id:r.id,h:{name:r.name,code:r.code||r.ref||'',email:D.email,phone:D.phone,assigned:r.assigned&&r.assigned!=='—'?r.assigned:'',source:D.source,status:fcGet(r,'status')||'',rank:fcGet(r,'rank')||r.rank||'',enrolled:(r.progs||[]).length},
   email:D.email,phone:D.phone,wa:fcGet(r,'wa')||null,dob:fcGet(r,'age')||'',gender:D.gender==='—'?'':D.gender,english:D.eng==='—'?'':D.eng,
   programs:leadInt(r),enrolledIn:r.progs||[],majors:pills('Majors Interested',r),university:fcGet(r,'uni')||'',screen:fcGet(r,'screen')||'',
   si:si?{type:si.type,title:si.title,time:si.time,tz:si.tz,platform:si.platform,link:si.link,country:si.country,city:si.city,loc:si.loc,who:si.who&&si.who.name}:null,
   sinotes:(r.si&&r.si.notes||[]).map(n=>({by:n.by,t:n.t,at:n.at,role:n.role||undefined,sys:n.sys||undefined})),
   notes:r.notes.map(n=>({t:n.t,by:n.by,at:n.at,role:n.role||undefined,sys:n.sys||undefined,fu:n.fu?{date:n.fu.date,channel:n.fu.ch,state:fuStat(n.fu)}:undefined})),
   next:nx?{date:nx.fu.date,channel:nx.fu.ch,state:fuStat(nx.fu)}:null,c}})}"""

def clean(o):
    if isinstance(o, dict): return {k: clean(v) for k, v in o.items() if v not in (None, "")}
    if isinstance(o, list): return [clean(x) for x in o]
    return o

with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1512, "height": 982})
    pg.clock.install(time="2026-12-07T10:00:00+02:00")
    pg.goto(src.as_uri() + "#leads"); pg.wait_for_timeout(3500)
    rows = pg.evaluate(JS); out = {}
    for r in rows:
        a = re.match(r"Answers(\d+) / (\d+) questionsDegree(.+?)Major(.+?)Year(.+)$", r["c"]["Application"])
        tk = re.search(r"Open tasks(.+)$", r["c"]["Notes & Tasks"])
        logs = [[x.strip(), w] for x, w in re.findall(r"(.+?)(Today|\d+d ago)", r["c"]["Activity Logs"])]
        card = {"email": r["email"], "phone": r["phone"], "gender": r["gender"], "english": r["english"], "source": r["h"]["source"],
                "application": {"answers": int(a.group(1)), "questions": int(a.group(2)), "degree": a.group(3), "major": a.group(4), "year": a.group(5)},
                "programs": r["programs"], "enrolledIn": r["enrolledIn"], "majors": r["majors"], "university": r["university"],
                "screening": {"date": r["screen"], **({"interview": r["si"]} if r["si"] else {}), **({"notes": r["sinotes"]} if r["sinotes"] else {})},
                "notes": {"notes": r["notes"], "openTasks": tk.group(1).strip() if tk else "None", **({"next": r["next"]} if r["next"] else {})}, "logs": logs}
        if r["wa"]: card["whatsapp"] = r["wa"]
        if r["dob"]: card["dob"] = r["dob"]
        out[r["id"]] = {"h": r["h"], "c": clean(card)}
    f = repo / "packages/mocks/data/lead-profiles.json"
    f.write_text(json.dumps({"rows": out}, separators=(",", ":"), ensure_ascii=False))
    print(len(out), round(f.stat().st_size / 1000), "KB"); print(json.dumps(out["L0"], ensure_ascii=False)[:900])
    b.close()
