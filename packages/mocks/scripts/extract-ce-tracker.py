#!/usr/bin/env python3
"""Full Cultural Exchange Tracker (packages/mocks/data/ce-tracker__<program>.json): for each program the 8 views of `#tracker`
(stage tabs Profile · Ticket · Interview · Visa · Travel, then Completed · Exited · Archived, and Exited › Pending), every row, as the same cell descriptors extract.py writes.
Relative dates are frozen at 7 Dec 2026. Run from the repo root:  python3 -I packages/mocks/scripts/extract-ce-tracker.py [program …]"""
import json, pathlib, re, sys, importlib.util
from playwright.sync_api import sync_playwright

repo = pathlib.Path(__file__).resolve().parents[3]
spec = importlib.util.spec_from_file_location("extract", repo / "packages/mocks/scripts/extract.py")
ex = importlib.util.module_from_spec(spec); spec.loader.exec_module(ex)
src = repo / "packages/ds/scripts/ref/proto-offline.html"
VIEWS = ["Profile", "Ticket", "Interview", "Visa", "Travel", "Completed", "Exited", "Archived", "Pending"]  # Pending (9 Dec): Exited tab → toolbar "Pending" (withdrawal requests)
slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")

with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1512, "height": 982})
    pg.clock.install(time="2026-12-07T10:00:00+02:00")
    pg.goto(src.as_uri() + "#tracker"); pg.wait_for_timeout(3500)
    progs = pg.evaluate("()=>EXP")
    for prog in (sys.argv[1:] or progs):
        pg.evaluate("p=>{S.ce.prog=p;PS.ceTrack=2000;PG.ceTrack=1;S.cf.stg=new Set();render()}", prog); pg.wait_for_timeout(900)
        out = {"program": prog, "views": {}}
        for v in VIEWS:
            if v in ("Completed", "Exited", "Archived", "Pending"):  # a status tab keeps the step columns of the stage chosen last: start from Profile, as a person opening the page does
                pg.evaluate("()=>{const b=[...document.querySelectorAll('#page .tabrow button')].find(x=>x.innerText.trim().startsWith('Profile'));b&&b.click()}"); pg.wait_for_timeout(500)
            pg.evaluate("t=>{const b=[...document.querySelectorAll('#page .tabrow button')].find(x=>x.innerText.trim().startsWith(t));b&&b.click()}", "Exited" if v == "Pending" else v); pg.wait_for_timeout(700)
            if v == "Pending":
                pg.evaluate("()=>document.querySelector('#page .pst-seg [data-v=\\'1\\']')?.click()"); pg.wait_for_timeout(700)
            d = pg.evaluate(ex.JS, ["tracker", v])
            if d is None: print("NO TABLE", prog, v); continue
            if not out.get("tabs"): out["tabs"] = d["tabs"]
            out["views"][v] = {"cols": d["cols"], "rows": d["rows"], "pager": d["pager"]}
        # a tab reads "<label> <count>"; Exited also carries the red pending dot (9 Dec): "Exited 19 1" → n 19, q 1
        def tab(x):
            m = re.match(r"^(.*?\D)\s*(\d[\d,]*)?(?:\s+(\d[\d,]*))?$", x["t"].strip())
            o = {"t": m[1].strip(), "n": m[2] or "0"}
            if m[3]: o["q"] = m[3]
            return o
        out["tabs"] = [tab(t) for t in out["tabs"]]
        f = repo / f"packages/mocks/data/ce-tracker__{slug(prog)}.json"
        f.write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))
        print(prog, {v: len(x["rows"]) for v, x in out["views"].items()}, round(f.stat().st_size / 1000), "KB")
    b.close()
