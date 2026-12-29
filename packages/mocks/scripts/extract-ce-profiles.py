#!/usr/bin/env python3
"""CE participant side-profile data (packages/mocks/data/ce-profiles__<program>.json): for every record of `S.T.ceTrack` of each Cultural Exchange program,
the header fields and the card data the prototype's `pvSec(name, r, 'pax')` shows (read from the HTML each card draws), as `ParticipantCardsData`.
Relative dates frozen at 7 Dec 2026. Run from the repo root:  python3 -I packages/mocks/scripts/extract-ce-profiles.py"""
import datetime, json, pathlib, re
from playwright.sync_api import sync_playwright

repo = pathlib.Path(__file__).resolve().parents[3]
src = repo / "packages/ds/scripts/ref/proto-offline.html"
slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
JS = r"""p=>{const N=['Main Info','Application','Stages','Documents','Resume','Placements','Appointments','Payments','Visa Info','Flights info','Notes & Tasks','Activity Logs'];
 const T=h=>{const d=document.createElement('div');d.innerHTML=h;return d.innerText.replace(/\s+/g,' ').trim()};
 const rowsOf=h=>{const d=document.createElement('div');d.innerHTML=h;return [...d.querySelectorAll('.justify-between')].map(e=>[...e.children].map(c=>c.innerText.replace(/\s+/g,' ').trim()))};
 return S.T.ceTrack.filter(r=>r.program===p).map(r=>{
  const c={};for(const n of N){const h=pvSec(n,r,'pax');c[n]={t:T(h),r:rowsOf(h)}}
  pxNotes(r);const nx=nextFu(r);
  const v=plView(r),pv={state:v.state,assigned:v.assigned||[],rej:v.rej||[],items:(v.items||[]).map(plFull)};
  // the card as it reads before an approval (29 Dec: an approved placement draws its own facts, which the app builds from `pv`)
  const keep=r.plx;r.plx={state:'Unassigned'};const plBase=T(pvSec('Placements',r,'pax'));r.plx=keep;
  const rv={gender:r.gender||'',nat:r.nat||'',eng:r.eng||'',start:r.start||'',end:r.end||'',appSt:appStOf(r)};
  return {rv,id:r.id,name:r.name,code:r.code,email:r.email,phone:r.phone,assigned:r.assigned||'',partner:r.partner||'',program:r.program,stage:r.stage,pstat:pstOf(r),exit:r.exit||null,arch:!!r.arch,wreq:r.wreq||null,done:r.done||null,
   dob:r.dob||'',start:r.start||'',end:r.end||'',eng:r.eng||'',gender:r.gender||'',dst:(typeof dateSt==='function'?dateSt(r):''),
   notes:r.notes.map(n=>({t:n.t,by:n.by,at:n.at,role:n.role||undefined,sys:n.sys||undefined,fu:n.fu?{date:n.fu.date,channel:n.fu.ch,state:fuStat(n.fu)}:undefined})),
   next:nx?{date:nx.fu.date,channel:nx.fu.ch,state:fuStat(nx.fu)}:null,
   visa:{open:!!r.visaOpen,on:r.visaOn||'',vints:r.vints||[],notes:r.vnotes||[]}, pv,plBase, c}})}"""

def ps(card, label, nxt=None):
    """value after a label in the card text (labels are concatenated without spaces)"""
    m = re.search(re.escape(label) + r"(.*?)(?=(?:%s)|$)" % "|".join(map(re.escape, nxt or [])), card["t"])
    return m.group(1).strip() if m else ""

def build(r):
    c = r["c"]; mi = c["Main Info"]["t"]
    g = lambda lab, nxt: ps(c["Main Info"], lab, nxt)
    scr = g("Screening interview", ["Age", "+ Add"])
    sm = re.match(r"(\d{1,2} \w+ \d{4})(?: · (\d{1,2}:\d{2} [AP]M))?", scr)
    app = c["Application"]["t"]; am = re.search(r"Application(APP-\d+)Progress(\d+)%Sections(\d+) / (\d+) completeStatus\d*\s*(.+)$", app)
    st = c["Stages"]["t"]; stm = re.search(r"Current stage(.+?)Steps done(\d+) / (\d+)(?:Next step(.+))?$", st)
    d = c["Documents"]["t"]; dm = re.match(r"(\d+)Approved(\d+)Pending(\d+)Rejected(\d+)Not uploaded", d)
    miss = re.search(r"Missing: (.+?)(?:Other documents:|$)", d); oth = re.search(r"Other documents: (\d+) · (.+)$", d)
    out = {"email": r["email"], "phone": r["phone"], "gender": ps(c["Main Info"], "Gender", ["English level"]), "english": ps(c["Main Info"], "English level", ["Screening interview"]),
           "dob": r["dob"], "application": {"id": am.group(1), "percent": int(am.group(2)), "done": int(am.group(3)), "sections": int(am.group(4)), "status": am.group(5).strip()},
           "stages": {"current": stm.group(1).strip(), "stepsDone": int(stm.group(2)), "stepsTotal": int(stm.group(3))},
           "documents": {"approved": int(dm.group(1)), "pending": int(dm.group(2)), "rejected": int(dm.group(3)), "notUploaded": int(dm.group(4)), "missing": [x.strip() for x in miss.group(1).split(",")] if miss else []}}
    am2 = re.search(r"Age(\d+)", mi)
    if am2: out["dob"] = f"{2026 - int(am2.group(1))}-01-01"
    if sm: out["screening"] = {"date": datetime.datetime.strptime(sm.group(1), "%d %b %Y").strftime("%Y-%m-%d"), **({"time": sm.group(2)} if sm.group(2) else {})}
    if stm.group(4): out["stages"]["next"] = stm.group(4).strip()
    if oth: out["documents"]["other"] = {"count": int(oth.group(1)), "names": oth.group(2).strip()}
    rs = c["Resume"]["t"]; rm = re.match(r"Last updated(.+?)Sections(\d+) / (\d+) filled(.*)$", rs)
    if rm: out["resume"] = {"updated": rm.group(1).strip(), "filled": int(rm.group(2)), "total": int(rm.group(3)), "sections": rm.group(4).strip()}
    pl = r["plBase"]; pm = re.match(r"Position(.+?)Company(.+?)Location(.+?)Status(.+?)Program dates(.+?)Assigned (\d+)Applied (\d+)Interested (\d+)", pl)
    if pm:
        dts = re.match(r"(\d{1,2} \w+ \d{4}) – (\d{1,2} \w+ \d{4})", pm.group(5))
        out["placement"] = {"position": pm.group(1), "company": pm.group(2), "location": pm.group(3), "state": pm.group(4), "applied": int(pm.group(7)), "interested": int(pm.group(8)), "assigned": int(pm.group(6)),
                            **({"start": dts.group(1), "end": dts.group(2), "datesState": r["dst"] or "Approved"} if dts else {})}
    out["pv"] = r["pv"]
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
    b = p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome"); pg = b.new_page(viewport={"width": 1512, "height": 982})
    pg.clock.install(time="2026-12-07T10:00:00+02:00")
    pg.goto(src.as_uri() + "#knowledge-center"); pg.wait_for_timeout(2500); pg.evaluate("location.hash='#tracker'"); pg.wait_for_timeout(2500)  # as a user gets there: the later prototype layers are applied
    for prog in pg.evaluate("()=>EXP"):
        rows = pg.evaluate(JS, prog); res = {}
        for r in rows:
            res[r["id"]] = {"rv": r["rv"], "h": {k: r[k] for k in ("name", "code", "email", "phone", "assigned", "partner", "program", "stage", "pstat", "exit", "arch", "wreq", "done", "eng", "gender", "start", "end")}, "visa": r["visa"], "c": build(r)}
        f = repo / f"packages/mocks/data/ce-profiles__{slug(prog)}.json"
        f.write_text(json.dumps({"program": prog, "rows": res}, separators=(",", ":"), ensure_ascii=False))
        bad = [i for i, v in res.items() if v["c"]["payments"].get("raw")]
        print(prog, len(res), round(f.stat().st_size / 1000), "KB", "unparsed payments", len(bad))
    b.close()
