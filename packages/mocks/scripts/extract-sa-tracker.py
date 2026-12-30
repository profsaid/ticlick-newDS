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
 /* rendering the Exited tab fills "Assigned to" of some exited records: keep what every record shows before that */
 window.__asg=window.__asg||new Map(S.T.saSch.map(r=>[r.id,r.assigned||'']));
 S.sa.prog=prog;for(const t of ['All','Shortlist','Preparing','Offer','Deposit','Final Offer','Visa','Flight','Commission','Completed','Exited']){S.saT.wp=0;S.saT.tab=t;render()}
 const docs=window.saDocCols().map(c=>c.k.slice(3));
 const L=S.T.saSch.filter(r=>r.program===prog);
 const txt=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent.replace(/\s+/g,' ').trim()};
 const met=new Map(S.T.saSch.map(r=>[r.id,r.met]));pvRender();S.T.saSch.forEach(r=>{delete r._fo;if(met.get(r.id)!==undefined)r.met=met.get(r.id)}) /* a side-profile render seeds the final approval of the records past Final Offer; the table keeps "met" */;
 const rows=L.map(r=>{
  window.saDocCols().forEach(c=>c.r(r));
  const a=S.T.saApps.find(x=>x.name===r.name&&x.program===r.program);
  const o={...r};delete o._hist;
  if(window.__asg.get(r.id)!==(r.assigned||''))o.assignedFirst=window.__asg.get(r.id);
  if(a){o.studentId=a.id;o.docs=a.docs||{}}
  o.appPct=window.saAppPct?.(r)??0;
  const ap=window.saApStOf(r);o.apTip=window.APF?window.APF.tip(ap,r):ap;
  if(window.saPlanOf){const p=window.saPlanOf(r);o.plan=p;o.planTxt=window.saPlanTxt(r)}
  if(typeof flOf==='function'&&(r.stg==='Flight'||r.fl||['Accommodation','Join','Commission'].includes(r.stg)||['Flight','Accommodation','Join','Commission'].includes(r.xs))){const f=flOf(r);if(f&&(f.arr||f.ret))o.flights=f}
  if(r.pst==='Exited'&&window.REF){const h=window.REF.col.r(r);const d=document.createElement('div');d.innerHTML=h;o.refCell={t:txt(h),title:d.firstElementChild?.getAttribute('title')||'',html:h.replace(/<svg[\s\S]*?<\/svg>/g,'')}}
  if(r.pst==='Exited')o.archOk=window.saArchOk?!!window.saArchOk(r):false;
  return o});
 return {program:prog,docs,hidden:S.saHide[prog]||[],rows}}"""

PEOPLE = r"""prog=>{
 const pills=(n,r)=>{const d=document.createElement('div');d.innerHTML=pvSec(n,r,'lead');return [...d.querySelectorAll('.fc-pill')].map(e=>e.getAttribute('data-tip')||e.textContent.replace(/\s+/g,' ').trim())};
 const T=h=>{const d=document.createElement('div');d.style.cssText='position:absolute;left:-9999px';d.innerHTML=h;document.body.appendChild(d);const t=d.innerText.replace(/\s+/g,' ').trim();d.remove();return t};
 const people={},recs={};
 for(const r of S.T.saSch.filter(x=>x.program===prog)){
  recs[r.id]={labels:rowLabels(r),stage:r.stage||''};
  const a=S.T.saApps.find(x=>x.name===r.name&&x.program===r.program);if(!a||people[a.id])continue;
  const docs=saDocsSeed(a),A=saAns(a),l=window.saLeadFor(r),D=leadData(l);fcSeed(l);siSeed(l);pxNotes(l);const nx=nextFu(l);
  const c={};for(const n of ['Application','Activity Logs','Notes & Tasks'])c[n]=T(pvSec(n,l,'lead'));
  const si=l.si&&l.si.type?l.si:null;
  const R=findRow(a.id).row||a,v=x=>x&&x!=='—'?x:'';
  people[a.id]={row:{code:R.code||'',assigned:v(R.assigned),partner:v(R.partner),visa:v(R.visa),start:v(R.start),end:v(R.end),stage:R.stage||'',labels:rowLabels(R)},name:a.name,email:a.email||'',phone:a.phone||'',status:a.status,reviewBy:a.reviewBy||'',reviewAt:a.reviewAt||'',submitted:a.enrolled||'',rejWhy:a.rejWhy||'',rejNote:a.rejNote||'',
   docs:DOCS_P.map(d=>({name:d,s:docs[d].s,at:docs[d].at||'',ver:docs[d].ver||0})),answers:A,
   lead:{id:l.id,status:fcGet(l,'status')||'',rank:fcGet(l,'rank')||l.rank||''},
   card:{email:D.email,phone:D.phone,gender:D.gender==='—'?'':D.gender,english:D.eng==='—'?'':D.eng,source:D.source,whatsapp:fcGet(l,'wa')||null,dob:fcGet(l,'age')||'',
    programs:leadInt(l),enrolledIn:l.progs||[],majors:pills('Majors Interested',l),university:fcGet(l,'uni')||'',screen:fcGet(l,'screen')||'',
    si:si?{type:si.type,title:si.title,time:si.time,tz:si.tz,platform:si.platform,link:si.link,country:si.country,city:si.city,loc:si.loc,who:si.who&&si.who.name}:null,
    sinotes:(l.si&&l.si.notes||[]).map(n=>({by:n.by,t:n.t,at:n.at,role:n.role||undefined,sys:n.sys||undefined})),
    notes:l.notes.map(n=>({t:n.t,by:n.by,at:n.at,role:n.role||undefined,sys:n.sys||undefined,fu:n.fu?{date:n.fu.date,channel:n.fu.ch,state:fuStat(n.fu)}:undefined})),
    next:nx?{date:nx.fu.date,channel:nx.fu.ch,state:fuStat(nx.fu)}:null,text:c}}}
 const f=(S.T.saTrack||S.T.saApps)[0];
 return {program:prog,people,records:recs,first:{id:f.id,labels:rowLabels(f)}}}"""

def clean(o):
    if isinstance(o, dict): return {k: clean(v) for k, v in o.items() if v not in (None, "")}
    if isinstance(o, list): return [clean(x) for x in o]
    return o

def card(r):
    """The `LeadCardsData` of the lead cards (as extract-lead-profiles.py builds it)."""
    text = r.pop("text")
    a = re.match(r"Answers\s*(\d+) / (\d+) questions\s*Degree\s*(.+?)\s*Major\s*(.+?)\s*Year\s*(.+?)(?:\s+Full Name.*)?$", text.get("Application", "").replace("\n", ""))
    tk = re.search(r"Open tasks\s*(.+)$", text.get("Notes & Tasks", ""))
    logs = [[x.strip(), w] for x, w in re.findall(r"(.+?)\s*(Today|\d+d ago)\s*", text.get("Activity Logs", ""))]
    screen, si, sinotes, nx = r.pop("screen", ""), r.pop("si", None), r.pop("sinotes", None), r.pop("next", None)
    notes = r.pop("notes", [])
    return {**r, "application": {"answers": int(a.group(1)), "questions": int(a.group(2)), "degree": a.group(3).strip(), "major": a.group(4).strip(), "year": a.group(5).strip()} if a else {"answers": 0, "questions": 0, "degree": "", "major": "", "year": ""},
            "screening": {**({"date": screen} if screen else {}), **({"interview": si} if si else {}), **({"notes": sinotes} if sinotes else {})},
            "notes": {"notes": notes, "openTasks": tk.group(1).strip() if tk else "None", **({"next": nx} if nx else {})}, "logs": logs}

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome"); pg = b.new_page(viewport={"width": 1512, "height": 982})
    pg.clock.install(time="2026-12-07T10:00:00+02:00")
    pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith("file:") else r.abort())
    pg.goto(src.as_uri() + "#sa/tracker"); pg.wait_for_timeout(3500); pg.clock.run_for(3000)
    progs = [x for x in pg.evaluate("()=>SA_PROGS") if x != "All programs"]
    index = {}  # record id and student id -> program slug (the full profile's deep link)
    for prog in progs:
        out = pg.evaluate(JS, prog)
        f = repo / f"packages/mocks/data/sa-tracker__{slug(prog)}.json"
        f.write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))
        print(prog, len(out["rows"]), round(f.stat().st_size / 1000), "KB")
    (repo / "packages/mocks/data/sa-tracker__all-programs.json").unlink(missing_ok=True)
    # people: after all the tracker files, because reading a lead creates the missing lead records
    for prog in progs:
        out = clean(pg.evaluate(PEOPLE, prog))
        for v in out["people"].values(): v["card"] = card(v["card"])
        index.update({k: slug(prog) for k in [*out["records"], *out["people"]]})
        f = repo / f"packages/mocks/data/sa-people__{slug(prog)}.json"
        f.write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))
        print(prog, len(out["people"]), "students", round(f.stat().st_size / 1000), "KB")
    (repo / "packages/mocks/data/sa-profile-index.json").write_text(json.dumps(index, separators=(",", ":")))
    b.close()
