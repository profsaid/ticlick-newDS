#!/usr/bin/env python3
"""Full Cultural Exchange Placements and Documents (packages/mocks/data/ce-placements__<program>.json, ce-documents__<program>.json), one file per program,
every row, as the same cell descriptors extract.py writes. Neither page has tabs in the prototype (the live `pgCePlace` is the paxPage one).
Relative dates are frozen at 7 Dec 2026. Run from the repo root:  python3 -I packages/mocks/scripts/extract-ce-pax.py [program …]"""
import json, pathlib, re, sys, importlib.util
from playwright.sync_api import sync_playwright

repo = pathlib.Path(__file__).resolve().parents[3]
spec = importlib.util.spec_from_file_location("extract", repo / "packages/mocks/scripts/extract.py")
ex = importlib.util.module_from_spec(spec); spec.loader.exec_module(ex)
src = repo / "packages/ds/scripts/ref/proto-offline.html"
slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")

def view(pg, route):
    d = pg.evaluate(ex.JS, [route, ""])
    if d is None: return None
    return {"cols": d["cols"], "rows": d["rows"], "pager": d["pager"], "tabs": d["tabs"]}

with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1512, "height": 982})
    pg.clock.install(time="2026-12-07T10:00:00+02:00")
    pg.goto(src.as_uri() + "#placements"); pg.wait_for_timeout(3500)
    progs = pg.evaluate("()=>EXP")
    for prog in (sys.argv[1:] or progs):
        pg.evaluate("a=>{S.ce.prog=a;PS.cePlace=2000;PG.cePlace=1;S.cf.stg=new Set();render()}", prog); pg.wait_for_timeout(900)
        v = view(pg, "placements")
        if v is None: print("NO TABLE placements", prog); continue
        out = {"program": prog, "cols": v["cols"], "rows": v["rows"], "pager": v["pager"]}
        f = repo / f"packages/mocks/data/ce-placements__{slug(prog)}.json"
        f.write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))
        print("placements", prog, len(out["rows"]), v["pager"], round(f.stat().st_size / 1000), "KB")
    pg.goto(src.as_uri() + "#documents"); pg.wait_for_timeout(2500)
    for prog in (sys.argv[1:] or progs):
        pg.evaluate("a=>{S.ce.prog=a;PS.ceDocs=2000;PG.ceDocs=1;S.cf.stg=new Set();render()}", prog); pg.wait_for_timeout(900)
        v = view(pg, "documents")
        if v is None: print("NO TABLE documents", prog); continue
        pay = pg.evaluate("ids=>ids.map(id=>(findRow(id).row||{}).invoice||'')", [r["id"] for r in v["rows"]])
        for r, x in zip(v["rows"], pay):
            if x: r["pay"] = x  # the record's own invoice state: the Filter panel's Payment Status reads it (the table has no invoice column)
        out = {"program": prog, "cols": v["cols"], "rows": v["rows"], "pager": v["pager"]}
        f = repo / f"packages/mocks/data/ce-documents__{slug(prog)}.json"
        f.write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))
        print("documents", prog, len(out["rows"]), v["pager"], round(f.stat().st_size / 1000), "KB")
    b.close()
