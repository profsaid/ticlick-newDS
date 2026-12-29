#!/usr/bin/env python3
"""Study Abroad student side-profile data (packages/mocks/data/sa-profiles__apps.json and __track.json): for every record of `S.T.saApps` (SA…, the Applications and Documents rows) and `S.T.saTrack` (ST…, the Tracker rows),
the header fields (school pills, "Going to" line, lead Status • Rank, program tags) and the card data the prototype's `pvSec(name, r, 'app')` shows with the Study Abroad Application card, as `ParticipantCardsData` with `variant: "app"` and `sa`.
Relative dates frozen at 7 Dec 2026. Run from the repo root:  python3 -I packages/mocks/scripts/extract-sa-profiles.py"""
import datetime, json, pathlib, re
from playwright.sync_api import sync_playwright

repo = pathlib.Path(__file__).resolve().parents[3]
src = repo / "packages/ds/scripts/ref/proto-offline.html"
slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
JS = r"""key=>{const N=['Main Info','Application','Stages','Documents','Resume','Placements','Appointments','Payments','Visa Info','Flights info','Notes & Tasks','Activity Logs'];
 const T=h=>{const d=document.createElement('div');d.innerHTML=h;return d.innerText.replace(/\s+/g,' ').trim()};
 const rowsOf=h=>{const d=document.createElement('div');d.innerHTML=h;return [...d.querySelectorAll('.justify-between')].map(e=>[...e.children].map(c=>c.innerText.replace(/\s+/g,' ').trim()))};
 const appOf=h=>{const d=document.createElement('div');d.innerHTML=h;
  return {rows:[...d.querySelectorAll(':scope > .justify-between')].map(e=>{const v=e.children[1];const p=v.querySelector('.pill');return [e.children[0].innerText.trim(),v.innerText.replace(/\s+/g,' ').trim(),p?p.className:'']}),
   list:[...d.querySelectorAll('button[data-u]')].map(b=>{const p=b.querySelector('.pill');return {u:b.dataset.u,major:b.querySelector('.cell').innerText.trim(),line:b.querySelector('.sub2').innerText.trim(),status:p.innerText.trim(),cls:p.className}})}};
 const stg=h=>{const d=document.createElement('div');d.innerHTML=h;return [...d.querySelectorAll('[title]')].map(e=>e.title)};
 return S.T[key].map(r=>{
  S.pv.open=r.id;S.pv.kind='app';S.pv.key=key;S.pv.base=null;S.pv.alt=null;
  const c={};for(const n of N){const h=pvSec(n,r,'app');c[n]={t:T(h),r:rowsOf(h)}}
  c.appx=appOf(pvSec('Application',r,'app'));c.stg=stg(pvSec('Stages',r,'app'));
  pxNotes(r);const nx=nextFu(r);
  /* the side panel links a student to the lead of the same name and program on first open (prototype `leadOf`) */
  if(!r.leadId){const l=S.leads.find(x=>x.progs?.includes(r.program)&&x.name===r.name);if(l)r.leadId=l.id}
  const lead=pvLeadOf(r),grp=pvGroup().map(x=>({id:x.id,label:x.program}));
  const sum=uaSum(r),L=uaOf(r);
  return {id:r.id,name:r.name,code:r.code,email:r.email,phone:r.phone,assigned:r.assigned||'',partner:r.partner||'',program:r.program,stage:r.stage,city:r.city||'',country:r.country||'',dob:r.dob||'',start:r.start||'',end:r.end||'',dst:(typeof dateSt==='function'?dateSt(r):''),
   schools:L.map(u=>({major:u.major,school:u.school})),summary:{t:sum.t,cls:sum.c},
   leadOf:lead?{id:lead.id,status:fcGet(lead,'status'),rank:fcGet(lead,'rank')}:null,tags:grp.length>1?grp:[],
   notes:r.notes.map(n=>({t:n.t,by:n.by,at:n.at,role:n.role||undefined,sys:n.sys||undefined,fu:n.fu?{date:n.fu.date,channel:n.fu.ch,state:fuStat(n.fu)}:undefined})),
   next:nx?{date:nx.fu.date,channel:nx.fu.ch,state:fuStat(nx.fu)}:null, c}})}"""

def ps(card, label, nxt=None):
    """value after a label in the card text (labels are concatenated without spaces)"""
    m = re.search(re.escape(label) + r"(.*?)(?=(?:%s)|$)" % "|".join(map(re.escape, nxt or [])), card["t"])
    return m.group(1).strip() if m else ""

def build(r):
    c = r["c"]; mi = c["Main Info"]["t"]
    g = lambda lab, nxt: ps(c["Main Info"], lab, nxt)
    sm = None  # the application drawer has no screening row
    dm0 = re.search(r"Date of birth(\d{1,2} \w{3} \d{4})", c["Main Info"]["t"])
    dob = datetime.datetime.strptime(dm0.group(1), "%d %b %Y").strftime("%Y-%m-%d") if dm0 else ""
    st = c["Stages"]["t"]; stm = re.search(r"Current stage(.+?)(?:Next stage(.+?))?(Status.?Pending)?$", st)
    SG = c["stg"]; cur = stm.group(1).strip()
    d = c["Documents"]["t"]; dm = re.match(r"(\d+)Approved(\d+)Pending(\d+)Rejected(\d+)Not uploaded", d)
    miss = re.search(r"Missing: (.+?)(?:Other documents:|$)", d); oth = re.search(r"Other documents: (\d+) · (.+)$", d)
    out = {"email": r["email"], "phone": r["phone"], "gender": ps(c["Main Info"], "Gender", ["English level"]), "english": ps(c["Main Info"], "English level", ["Date of birth"]),
           "dob": dob, "variant": "app",
           "stages": {"current": cur, "stepsDone": 0, "stepsTotal": 1, "stageBars": {"names": SG, "index": SG.index(cur) if cur in SG else 0}},
           "documents": {"approved": int(dm.group(1)), "pending": int(dm.group(2)), "rejected": int(dm.group(3)), "notUploaded": int(dm.group(4)), "missing": [x.strip() for x in miss.group(1).split(",")] if miss else []}}
    ax = c["appx"]; kv = {k: v for k, v, _ in ax["rows"]}
    if "Application" in kv:  # a lead's enrolment record: the plain application card
        out["application"] = {"id": kv["Application"], "percent": int(kv["Progress"].rstrip("%")), "done": int(kv["Sections"].split(" / ")[0]), "sections": int(kv["Sections"].split(" / ")[1].split()[0]), "status": re.sub(r"^\d+", "", kv["Status"]).strip()}
    else:
        out["sa"] = {"rows": ax["rows"], "schools": ax["list"]}
    if sm: out["screening"] = {"date": datetime.datetime.strptime(sm.group(1), "%d %b %Y").strftime("%Y-%m-%d"), **({"time": sm.group(2)} if sm.group(2) else {})}
    if stm.group(2) and stm.group(2).strip() != "Last stage": out["stages"]["next"] = stm.group(2).strip()
    if stm.group(3): out["stages"]["pending"] = True
    if oth: out["documents"]["other"] = {"count": int(oth.group(1)), "names": oth.group(2).strip()}
    rs = c["Resume"]["t"]; rm = re.match(r"Last updated(.+?)Sections(\d+) / (\d+) filled(.*)$", rs)
    if rm: out["resume"] = {"updated": rm.group(1).strip(), "filled": int(rm.group(2)), "total": int(rm.group(3)), "sections": rm.group(4).strip()}
    pl = c["Placements"]["t"]; pm = re.match(r"Position(.+?)Company(.*?)Location(.+?)Status(.+?)Program dates(.+?)Assigned (\d+)Applied (\d+)Interested (\d+)", pl)
    if pm:
        dts = re.match(r"(\d{1,2} \w+ \d{4}) – (\d{1,2} \w+ \d{4})", pm.group(5))
        out["placement"] = {"position": pm.group(1), "company": pm.group(2), "location": ", ".join(x for x in (r["city"], r["country"]) if x) or pm.group(3), "state": pm.group(4), "applied": int(pm.group(7)), "interested": int(pm.group(8)), "assigned": int(pm.group(6)),
                            **({"start": dts.group(1), "end": dts.group(2), "datesState": r["dst"] or "Approved"} if dts else {})}
    ap = c["Appointments"]["t"]; apm = re.match(r"(\d+)(\w{3})(.+?)(\d{1,2}:\d{2} [AP]M · .+?)(Upcoming|Past|Cancelled|Done|Rescheduled)Upcoming (\d+)Past (\d+)", ap)
    if apm: out["appointments"] = {"upcoming": int(apm.group(6)), "past": int(apm.group(7)), "next": {"day": apm.group(1), "month": apm.group(2), "title": apm.group(3).strip(), "when": apm.group(4).strip(), "status": apm.group(5)}}
    else:
        a2 = re.search(r"Upcoming (\d+)Past (\d+)", ap)
        if a2: out["appointments"] = {"upcoming": int(a2.group(1)), "past": int(a2.group(2))}
    py = c["Payments"]["t"]; pym = re.match(r"Invoice(.+?)Status(.+?)Paid\$([\d,]+) of \$([\d,]+)", py)
    out["payments"] = {"invoice": pym.group(1).strip(), "status": pym.group(2).strip(), "paid": int(pym.group(3).replace(",", "")), "total": int(pym.group(4).replace(",", ""))} if pym else {"invoice": "—", "status": "Unpaid", "paid": 0, "total": 0, "raw": py}
    vi = c["Visa Info"]["t"]; vm = re.match(r"Visa status(.+?)Interview date(.+)$", vi)
    if vm: out["visa"] = {"status": vm.group(1).strip(), "interview": None if vm.group(2).strip() == "—" else vm.group(2).strip()}
    fl = c["Flights info"]["t"]; fm = re.match(r"Flight(.+?)Arrival(.+)$", fl)
    if fm: out["flight"] = {"flight": fm.group(1).strip(), "arrival": fm.group(2).strip()}
    tk = re.search(r"Open tasks(.+)$", c["Notes & Tasks"]["t"])
    out["notes"] = {"notes": r["notes"], "openTasks": tk.group(1).strip() if tk else "None", **({"next": r["next"]} if r["next"] else {})}
    out["logs"] = [[a.strip(), w] for a, w in re.findall(r"(.+?)(Today|\d+d ago)", c["Activity Logs"]["t"])]
    return out

with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1512, "height": 982})
    pg.clock.install(time="2026-12-07T10:00:00+02:00")
    pg.goto(src.as_uri() + "#sa/tracker"); pg.wait_for_timeout(3500)
    for key, name in (("saApps", "apps"), ("saTrack", "track")):
        rows = pg.evaluate(JS, key); res = {}
        for r in rows:
            res[r["id"]] = {"h": {k: r[k] for k in ("name", "code", "email", "phone", "assigned", "partner", "program", "stage", "schools", "summary", "leadOf", "tags")}, "c": build(r)}
        f = repo / f"packages/mocks/data/sa-profiles__{name}.json"
        f.write_text(json.dumps({"rows": res}, separators=(",", ":"), ensure_ascii=False))
        bad = [i for i, v in res.items() if v["c"]["payments"].get("raw")]
        print(key, len(res), round(f.stat().st_size / 1000), "KB", "unparsed payments", len(bad))
    b.close()
