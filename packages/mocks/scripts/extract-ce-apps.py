#!/usr/bin/env python3
"""Full Cultural Exchange Applications and All Participants (packages/mocks/data/ce-applications__<program>.json, ce-all-participants__<program>.json),
one file per program, every row, as the same cell descriptors extract.py writes. Relative dates frozen at 7 Dec 2026.
Run from the repo root:  python3 -I packages/mocks/scripts/extract-ce-apps.py [program …]"""
import json, pathlib, re, sys, importlib.util
from playwright.sync_api import sync_playwright

repo = pathlib.Path(__file__).resolve().parents[3]
spec = importlib.util.spec_from_file_location("extract", repo / "packages/mocks/scripts/extract.py")
ex = importlib.util.module_from_spec(spec); spec.loader.exec_module(ex)
src = repo / "packages/ds/scripts/ref/proto-offline.html"
slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
PAGES = [("applications", "ceApps", "ce-applications"), ("all-participants", "ceAll", "ce-all-participants")]

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome"); pg = b.new_page(viewport={"width": 1512, "height": 982})
    pg.clock.install(time="2026-12-07T10:00:00+02:00")
    for route, key, stem in PAGES:
        pg.goto(src.as_uri() + "#" + route); pg.wait_for_timeout(3500)
        progs = pg.evaluate("()=>EXP")
        for prog in (sys.argv[1:] or progs):
            pg.evaluate("a=>{S.ce.prog=a;render()}", [prog][0]); pg.evaluate(f"()=>{{PS.{key}=2000;PG.{key}=1;render()}}"); pg.wait_for_timeout(900)
            d = pg.evaluate(ex.JS, [route, ""])
            if d is None: print("NO TABLE", route, prog); continue
            # "Level of English" sorts by the record's raw `eng`, not by the value the cell shows (prototype `applyRows`: String(a[k]))
            at = [c["label"] for c in d["cols"]].index("Level of English") if key == "ceAll" else -1
            if at >= 0:
                raw = pg.evaluate("ids=>ids.map(id=>String(S.T.ceAll.find(x=>x.id===id).eng))", [r["id"] for r in d["rows"]])
                for r, v in zip(d["rows"], raw): r["cells"][at]["sv"] = v
            out = {"program": prog, "cols": d["cols"], "rows": d["rows"], "pager": d["pager"]}
            f = repo / f"packages/mocks/data/{stem}__{slug(prog)}.json"
            f.write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))
            print(route, prog, len(out["rows"]), d["pager"], round(f.stat().st_size / 1000), "KB")
    b.close()
