#!/usr/bin/env python3
"""Full Study Abroad Schools (100 rows) and Majors (380 rows) (packages/mocks/data/sa_schools.json, sa_majors.json), every row, as the same cell descriptors extract.py writes,
plus `stats` (the three stat cards: Connected schools, Countries, Majors). Relative dates frozen at 7 Dec 2026.
Run from the repo root:  python3 -I packages/mocks/scripts/extract-sa-catalog.py"""
import json, pathlib, sys, importlib.util
from playwright.sync_api import sync_playwright

repo = pathlib.Path(__file__).resolve().parents[3]
spec = importlib.util.spec_from_file_location("extract", repo / "packages/mocks/scripts/extract.py")
ex = importlib.util.module_from_spec(spec); spec.loader.exec_module(ex)
src = repo / "packages/ds/scripts/ref/proto-offline.html"

with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1512, "height": 982})
    pg.clock.install(time="2026-12-07T10:00:00+02:00")
    for route, key in (("sa/schools", "schools"), ("sa/majors", "majors")):
        pg.goto(src.as_uri() + "#" + route); pg.wait_for_timeout(3000)
        pg.evaluate(f"()=>{{S.majSchool=null;PS.{key}=3000;PG.{key}=1;render()}}"); pg.wait_for_timeout(900)
        d = pg.evaluate(ex.JS, [route, ""])
        stats = pg.evaluate("()=>[S.T.schools.filter(r=>r.status==='Connected').length,new Set(S.T.schools.map(r=>r.cc)).size,S.T.majors.length]")
        d["stats"] = stats
        f = repo / f"packages/mocks/data/sa_{key}.json"
        f.write_text(json.dumps(d, ensure_ascii=False, indent=0))
        print(route, len(d["rows"]), d["pager"], stats, [c["label"] for c in d["cols"]])
    print(pg.evaluate("()=>JSON.stringify({s:[filterFields('schools').map(f=>f.label||f.k),grpList('schools')],m:[filterFields('majors').map(f=>f.label||f.k),grpList('majors')]})"))
    b.close()
