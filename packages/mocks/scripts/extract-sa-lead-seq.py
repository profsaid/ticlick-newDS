#!/usr/bin/env python3
"""Lead records the prototype creates lazily for Study Abroad students with no lead (prototype `saLeadFor`): the n-th one made in a session is a copy of
lead `n % 97` with id `LSA<n>` (n = 1500, 1501, …), so its details follow the order the profiles are opened in, not the student.
→ packages/mocks/data/sa-lead-seq.json: the details of the 1st … 40th lead made (everything but the student's own name, e-mail, phone, programs and majors).
Run from the repo root:  python3 -I packages/mocks/scripts/extract-sa-lead-seq.py"""
import json, pathlib, re
from playwright.sync_api import sync_playwright

repo = pathlib.Path(__file__).resolve().parents[3]
src = repo / "packages/ds/scripts/ref/proto-offline.html"
ns = {}
# the PEOPLE reader and the card builder of extract-sa-tracker.py
code = (repo / "packages/mocks/scripts/extract-sa-tracker.py").read_text()
people = code.split('PEOPLE = r"""', 1)[1].split('"""', 1)[0]
exec("import re\n" + code[code.index("def clean(o):"):code.index("with sync_playwright() as p:")], ns)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome"); pg = b.new_page(viewport={"width": 1512, "height": 982})
    pg.clock.install(time="2026-12-07T10:00:00+02:00")
    pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith("file:") else r.abort())
    pg.goto(src.as_uri() + "#sa/tracker"); pg.wait_for_timeout(3500); pg.clock.run_for(3000)
    # one student with no lead, made the 1st … 40th lazy lead of the session
    prog, name = pg.evaluate("""()=>{const r=S.T.saSch.find(r=>!S.leads.some(l=>l.name===r.name&&(l.progs||[]).includes(r.program))&&S.T.saApps.some(a=>a.name===r.name&&a.program===r.program));return [r.program,r.name]}""")
    seq = []
    for k in range(40):
        out = pg.evaluate("""([k,prog,name,src])=>{const keep=S.leads.slice(),ids=S.T.saSch.map(x=>x.leadId),all=S.T.saSch.slice();
          if(S.leads.length!==1500)throw new Error('expected 1500 leads, got '+S.leads.length);
          for(let i=0;i<k;i++)S.leads.push({id:'x'+i,name:'',progs:[]});
          const mine=all.filter(x=>x.program===prog&&x.name===name);S.T.saSch=mine;
          let v;try{v=eval(src)(prog)}finally{S.T.saSch=all;S.leads.length=0;S.leads.push(...keep);all.forEach((x,j)=>x.leadId=ids[j])}
          return Object.values(v.people)[0]}""", [k, prog, name, "(" + people + ")"])
        v = ns["clean"](out)
        card = ns["card"](v["card"])
        for key in ("email", "phone", "programs", "enrolledIn", "majors"): card.pop(key, None)
        assert v["lead"]["id"] == f"LSA{1500 + k}", v["lead"]
        seq.append({"status": v["lead"].get("status", ""), "rank": v["lead"].get("rank", ""), "card": card})
    f = repo / "packages/mocks/data/sa-lead-seq.json"
    f.write_text(json.dumps(seq, separators=(",", ":"), ensure_ascii=False))
    print(len(seq), round(f.stat().st_size / 1000), "KB", seq[0]["status"], seq[1]["status"])
    b.close()
