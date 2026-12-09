#!/usr/bin/env python3
"""Full Study Abroad Tracker (packages/mocks/data/sa-tracker__<program>.json), one file per program (8) plus All programs: the 6 stage tabs of `#sa/tracker`
(Profile · Shortlist · Applied · Offer · Visa · Travel), every row, as the same cell descriptors extract.py writes. Relative dates frozen at 7 Dec 2026.
Run from the repo root:  python3 -I packages/mocks/scripts/extract-sa-tracker.py [program …]"""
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
    pg.goto(src.as_uri() + "#sa/tracker"); pg.wait_for_timeout(3500)
    progs = pg.evaluate("()=>SA_PROGS"); stages = pg.evaluate("()=>SA_STG")
    for prog in (sys.argv[1:] or progs):
        out = {"program": prog, "views": {}}
        for v in stages:
            pg.evaluate("a=>{S.sa.prog=a[0];S.sa.stg=a[1];PS.saTrack=3000;PG.saTrack=1;S.cf.stg=new Set();render()}", [prog, v]); pg.wait_for_timeout(800)
            d = pg.evaluate(ex.JS, ["sa/tracker", v])
            if d is None: print("NO TABLE", prog, v); continue
            if not out.get("tabs"): out["tabs"] = d["tabs"]
            out["views"][v] = {"cols": d["cols"], "rows": d["rows"], "pager": d["pager"]}
        out["tabs"] = [{"t": re.sub(r"\s+\d[\d,]*$", "", t["t"]), "n": (re.search(r"(\d[\d,]*)$", t["t"]) or [None, "0"])[1]} for t in out["tabs"]]
        f = repo / f"packages/mocks/data/sa-tracker__{slug(prog)}.json"
        f.write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))
        print(prog, {v: len(x["rows"]) for v, x in out["views"].items()}, out["tabs"][:1], round(f.stat().st_size / 1000), "KB")
    b.close()
