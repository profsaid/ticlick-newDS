#!/usr/bin/env python3
"""Full Cultural Exchange Tracker (packages/mocks/data/ce-tracker__<program>.json): for each program the views of `#tracker`
(stage tabs Profile · Ticket · Interview · Visa · Travel, then Completed · Exited and Exited › Pending), every row, as the same cell descriptors extract.py writes.
13 Dec: Archived is no tab — it is the last field of the Filter panel. Completed and Exited are read with both Archived values picked, and every row says
whether it is archived (`arch`), so the app can apply the filter (nothing picked = not archived, as the prototype's `pstArchOk`).
Relative dates are frozen at 7 Dec 2026. Run from the repo root:  python3 -I packages/mocks/scripts/extract-ce-tracker.py [program …]"""
import json, pathlib, re, sys, importlib.util
from playwright.sync_api import sync_playwright

repo = pathlib.Path(__file__).resolve().parents[3]
spec = importlib.util.spec_from_file_location("extract", repo / "packages/mocks/scripts/extract.py")
ex = importlib.util.module_from_spec(spec); spec.loader.exec_module(ex)
src = repo / "packages/ds/scripts/ref/proto-offline.html"
VIEWS = ["Profile", "Ticket", "Interview", "Visa", "Travel", "Completed", "Exited", "Pending", "All"]
slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome"); pg = b.new_page(viewport={"width": 1512, "height": 982})
    pg.clock.install(time="2026-12-07T10:00:00+02:00")
    pg.goto(src.as_uri() + "#knowledge-center"); pg.wait_for_timeout(2500); pg.evaluate("location.hash='#tracker'"); pg.wait_for_timeout(2500)  # as a user gets there: the later prototype layers are applied
    progs = pg.evaluate("()=>EXP")
    for prog in (sys.argv[1:] or progs):
        pg.evaluate("p=>{S.ce.prog=p;PS.ceTrack=2000;PG.ceTrack=1;S.cf.stg=new Set();render()}", prog); pg.wait_for_timeout(900)
        out = {"program": prog, "views": {}}
        for v in VIEWS:
            if v in ("Completed", "Exited", "Pending", "All"):  # a status tab keeps the step columns of the stage chosen last: start from Profile, as a person opening the page does
                pg.evaluate("()=>{S.xf&&S.xf.ceTrack&&delete S.xf.ceTrack.arch;const b=[...document.querySelectorAll('#page .tabrow button')].find(x=>x.innerText.trim().startsWith('Profile'));b&&b.click()}"); pg.wait_for_timeout(500)
            t = "Exited" if v == "Pending" else v
            pg.evaluate("t=>{const b=[...document.querySelectorAll('#page .tabrow button')].find(x=>x.innerText.trim().startsWith(t));b&&b.click()}", t); pg.wait_for_timeout(700)
            if v == "Pending": pg.evaluate("()=>{pstS().pend=true;render()}"); pg.wait_for_timeout(500)
            if v == "Exited": pg.evaluate("()=>{pstS().pend=false;render()}"); pg.wait_for_timeout(500)
            if v in ("Completed", "Exited"): pg.evaluate("()=>{S.xf=S.xf||{};S.xf.ceTrack=S.xf.ceTrack||{};S.xf.ceTrack.arch=new Set(['Archived','Not archived']);render()}"); pg.wait_for_timeout(500)
            d = pg.evaluate(ex.JS, ["tracker", v])
            if d is not None:
                meta = pg.evaluate("ids=>ids.map(id=>{const r=findRow(id).row||{};return [!!r.arch,r.invoice||'']})", [r["id"] for r in d["rows"]])
                for r, (a, pay) in zip(d["rows"], meta):
                    if a: r["arch"] = 1
                    if pay: r["pay"] = pay  # the record's own invoice state: the Filter panel's Invoice field reads it, not the cell
            if d is None: print("NO TABLE", prog, v); continue
            if not out.get("tabs"): out["tabs"] = d["tabs"]
            out["views"][v] = {"cols": d["cols"], "rows": d["rows"], "pager": d["pager"]}
        # Completed / Exited / Pending keep the step columns of the stage tab chosen last: read them for the other stages (Profile's are in the views; Visa and All have none)
        out["statusSteps"] = {}
        click = "t=>{const b=[...document.querySelectorAll('#page .tabrow button')].find(x=>x.innerText.trim().startsWith(t));b&&b.click()}"
        for st in ("Ticket", "Interview", "Travel"):
            step = out["statusSteps"][st] = {"cols": [], "rows": {}}
            for v in ("Completed", "Exited", "Pending"):
                pg.evaluate("()=>{S.xf&&S.xf.ceTrack&&delete S.xf.ceTrack.arch;render()}"); pg.wait_for_timeout(300)
                pg.evaluate(click, st); pg.wait_for_timeout(500)
                pg.evaluate(click, "Exited" if v == "Pending" else v); pg.wait_for_timeout(600)
                pg.evaluate("p=>{pstS().pend=p;render()}", v == "Pending"); pg.wait_for_timeout(300)
                if v != "Pending": pg.evaluate("()=>{S.xf=S.xf||{};S.xf.ceTrack=S.xf.ceTrack||{};S.xf.ceTrack.arch=new Set(['Archived','Not archived']);render()}"); pg.wait_for_timeout(500)
                d = pg.evaluate(ex.JS, ["tracker", v])
                if d is None: continue
                names = [c["label"] for c in d["cols"]]
                a, z = names.index("Last update") + 1, names.index("Actions")
                step["cols"] = d["cols"][a:z]
                for r in d["rows"]: step["rows"][r["id"]] = r["cells"][a:z]
        out["tabs"] = [{"t": m.group(1), "n": m.group(2)} if (m := re.match(r"^(.*?)\s+(\d[\d,]*)", t["t"])) else {"t": t["t"], "n": "0"} for t in out["tabs"]]  # Exited also carries the red count of pending requests after its own count
        f = repo / f"packages/mocks/data/ce-tracker__{slug(prog)}.json"
        f.write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))
        print(prog, {v: len(x["rows"]) for v, x in out["views"].items()}, round(f.stat().st_size / 1000), "KB")
    b.close()
