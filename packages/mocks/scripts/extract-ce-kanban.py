#!/usr/bin/env python3
"""CE Tracker Kanban (packages/mocks/data/ce-kanban__<program>.json): every participant of each Cultural Exchange program (`act` = Active, the ones the board lists; the others come back when a status change makes them Active again) with what `kbCard` / `kbBoard` read —
id, name, code, email, stage, steps done in the stage, partner, assignee, reached date, withdrawal request. Relative dates frozen at 7 Dec 2026.
Run from the repo root:  python3 -I packages/mocks/scripts/extract-ce-kanban.py"""
import json, pathlib, re
from playwright.sync_api import sync_playwright

repo = pathlib.Path(__file__).resolve().parents[3]
src = repo / "packages/ds/scripts/ref/proto-offline.html"
slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
JS = """p=>{S.ce.prog=p;return S.T.ceTrack.filter(r=>r.program===p).map(r=>({act:pstOf(r)==='Active'?1:0,id:r.id,name:r.name,code:r.code,email:r.email,stage:r.stage,done:r.steps[r.stage],steps:EX_STG.map(x=>r.steps[x]),
  partner:r.partner||'',assigned:r.assigned||'',reached:String(r.reached||''),wr:/ithdrawal/.test(pstatPill(r,'x'))?1:0}))}"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1512, "height": 982})
    pg.clock.install(time="2026-12-07T10:00:00+02:00")
    pg.goto(src.as_uri() + "#knowledge-center"); pg.wait_for_timeout(2500); pg.evaluate("location.hash='#tracker'"); pg.wait_for_timeout(2500)  # as a user gets there: the later prototype layers are applied
    for prog in pg.evaluate("()=>EXP"):
        cards = pg.evaluate(JS, prog)
        f = repo / f"packages/mocks/data/ce-kanban__{slug(prog)}.json"
        f.write_text(json.dumps({"program": prog, "cards": cards}, separators=(",", ":"), ensure_ascii=False))
        by = {}
        for c in cards: by[c["stage"]] = by.get(c["stage"], 0) + 1
        print(prog, len(cards), by, sum(c["wr"] for c in cards), "wr", round(f.stat().st_size / 1000), "KB")
    b.close()
