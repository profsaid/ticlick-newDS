#!/usr/bin/env python3
"""Full Study Abroad School Applications (packages/mocks/data/sa-school-applications__<program>.json), one file per program (8) plus All programs: the 9 status tabs of
`#sa/school-applications` (All · Shortlisted · Preparing · Submitted · Offer received · Offer accepted · Confirmed · Enrolled · Closed), every row, each tab with its own columns,
as the same cell descriptors extract.py writes (default order = nearest deadline first). Relative dates frozen at 7 Dec 2026.
Run from the repo root:  python3 -I packages/mocks/scripts/extract-sa-sch.py [program …]"""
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
    pg.goto(src.as_uri() + "#sa/school-applications"); pg.wait_for_timeout(3500)
    progs = pg.evaluate("()=>SA_PROGS"); tabs = ["All"] + pg.evaluate("()=>[...UA_ST,'Closed']")
    for prog in (sys.argv[1:] or progs):
        out = {"program": prog, "views": {}, "counts": {}}
        for v in tabs:
            pg.evaluate("a=>{S.sa.prog=a[0];S.ua.tab=a[1];PS.saSch=3000;PG.saSch=1;render()}", [prog, v]); pg.wait_for_timeout(800)
            d = pg.evaluate(ex.JS, ["sa/school-applications", v])
            if d is None: print("NO TABLE", prog, v); continue
            out["views"][v] = {"cols": d["cols"], "rows": d["rows"], "pager": d["pager"]}
        out["counts"] = {v: len(x["rows"]) for v, x in out["views"].items()}
        f = repo / f"packages/mocks/data/sa-school-applications__{slug(prog)}.json"
        f.write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))
        print(prog, out["counts"], round(f.stat().st_size / 1000), "KB")
    b.close()
