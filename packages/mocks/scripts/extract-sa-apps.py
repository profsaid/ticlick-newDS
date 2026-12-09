#!/usr/bin/env python3
"""Full Study Abroad Applications (packages/mocks/data/sa-applications__<program>.json), one file per program (8) plus All programs, every row of the "All" tab
as the same cell descriptors extract.py writes, plus `tabs`: for each status tab the ids of its rows in the prototype's order (Pending review = oldest first).
Relative dates frozen at 7 Dec 2026. Run from the repo root:  python3 -I packages/mocks/scripts/extract-sa-apps.py [program …]"""
import json, pathlib, re, sys, importlib.util
from playwright.sync_api import sync_playwright

repo = pathlib.Path(__file__).resolve().parents[3]
spec = importlib.util.spec_from_file_location("extract", repo / "packages/mocks/scripts/extract.py")
ex = importlib.util.module_from_spec(spec); spec.loader.exec_module(ex)
src = repo / "packages/ds/scripts/ref/proto-offline.html"
slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")

with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1512, "height": 982})
    pg.clock.install(time="2026-12-07T10:00:00+02:00")
    pg.goto(src.as_uri() + "#sa/applications"); pg.wait_for_timeout(3500)
    progs = pg.evaluate("()=>SA_PROGS")
    tabs = pg.evaluate("()=>SA_ST_TABS")
    for prog in (sys.argv[1:] or progs):
        out = None; tabrows = {}
        for t in tabs:
            pg.evaluate("a=>{S.sa.prog=a[0];S.ua.tab=a[1];PS.saApps=3000;PG.saApps=1;S.saOpen=new Set();render()}", [prog, t]); pg.wait_for_timeout(900)
            d = pg.evaluate(ex.JS, ["sa/applications", ""])
            if d is None: print("NO TABLE", prog, t); continue
            tabrows[t] = [r["id"] for r in d["rows"] if not r["id"].startswith("SS")]  # SS… = the school-application sub-rows the prototype opens under a tab
            if t == "All": out = {"program": prog, "cols": d["cols"], "rows": [r for r in d["rows"] if not r["id"].startswith("SS")], "pager": d["pager"], "tabs": tabrows}
        if out is None: continue
        # the four stat cards (Pending review, School applications open, Offers waiting, Enrolled) of the program, as pgSaApps counts them
        out["stats"] = pg.evaluate("()=>{const all=S.T.saApps.filter(saProg),sch=S.T.saSch.filter(saProg);return [all.filter(r=>r.status==='Pending').length,sch.filter(u=>u.status!=='Closed').length,sch.filter(u=>u.status==='Offer received').length,sch.filter(u=>u.status==='Enrolled').length]}")
        f = repo / f"packages/mocks/data/sa-applications__{slug(prog)}.json"
        f.write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))
        print(prog, len(out["rows"]), {k: len(v) for k, v in tabrows.items()}, round(f.stat().st_size / 1000), "KB")
    b.close()
