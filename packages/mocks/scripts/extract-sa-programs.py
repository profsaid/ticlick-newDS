#!/usr/bin/env python3
"""Study Abroad programs list (packages/mocks/data/sample__sa-programs.json): the prototype's `S.T.progSa` rows, used by the Study Abroad Programs page and the program wizard's review.
Run from the repo root:  python3 -I packages/mocks/scripts/extract-sa-programs.py"""
import json, pathlib
from playwright.sync_api import sync_playwright

repo = pathlib.Path(__file__).resolve().parents[3]
src = repo / "packages/ds/scripts/ref/proto-offline.html"
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page()
    pg.clock.install(time="2026-12-07T10:00:00+02:00")
    pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith("file:") else r.abort())
    pg.goto(src.as_uri() + "#sa/programs")
    pg.wait_for_function("typeof S!=='undefined' && !!S.T && !!S.T.progSa")
    rows = pg.evaluate("S.T.progSa.map(({id,name,code,status,schools,ccs,stages,responses})=>({id,name,code,status,schools,ccs,stages,responses}))")
    (repo / "packages/mocks/data/sample__sa-programs.json").write_text(json.dumps(rows, ensure_ascii=False, indent=1) + "\n")
    print(len(rows), "programs")
    b.close()
