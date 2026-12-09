#!/usr/bin/env python3
"""Full Study Abroad Documents (packages/mocks/data/sa-documents__<program>.json), one file per program (9 with All programs), every row, as the same cell descriptors extract.py writes.
"All programs" is the 9th file (all 2,400 rows, the prototype's own order).
Relative dates frozen at 7 Dec 2026. Run from the repo root:  python3 -I packages/mocks/scripts/extract-sa-docs.py [program …]"""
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
    pg.goto(src.as_uri() + "#sa/documents"); pg.wait_for_timeout(3500)
    progs = [x for x in pg.evaluate("()=>SA_PROGS") if x != "All programs"]
    for prog in (sys.argv[1:] or ["All programs"] + progs):
        pg.evaluate("a=>{S.sa.prog=a;PS.saDocs=3000;PG.saDocs=1;render()}", prog); pg.wait_for_timeout(1200)
        d = pg.evaluate(ex.JS, ["sa/documents", ""])
        if d is None: print("NO TABLE", prog); continue
        out = {"program": prog, "cols": d["cols"], "rows": d["rows"], "pager": d["pager"]}
        f = repo / f"packages/mocks/data/sa-documents__{slug(prog)}.json"
        f.write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))
        print(prog, len(out["rows"]), d["pager"], round(f.stat().st_size / 1000), "KB")
    b.close()
