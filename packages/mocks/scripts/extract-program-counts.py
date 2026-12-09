#!/usr/bin/env python3
"""Program counts for the Program switcher (packages/mocks/data/program-counts.json): the programs of Cultural Exchange (`EXP`) and Study Abroad
(`SA_PROGS`), and for each table the number of rows per program, as the prototype's `progSwitch` shows them (`S.T[key].filter(r=>r.program===p).length`).
Run from the repo root:  python3 -I packages/mocks/scripts/extract-program-counts.py"""
import json, pathlib
from playwright.sync_api import sync_playwright

repo = pathlib.Path(__file__).resolve().parents[3]
src = repo / "packages/ds/scripts/ref/proto-offline.html"
JS = """()=>{const one=(list,keys)=>{const o={};keys.forEach(k=>{const R=S.T[k];if(!Array.isArray(R))return;o[k]={};list.forEach(p=>{o[k][p]=p==='All programs'?R.length:R.filter(r=>r.program===p).length})});return o};
 return {ce:{programs:EXP,counts:one(EXP,['ceApps','ceAll','cePlace','ceTrack','ceDocs'])},sa:{programs:SA_PROGS,counts:one(SA_PROGS,['saApps','saSch','saTrack','saDocs'])},psKey:PS_KEY}}"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1512, "height": 982})
    pg.clock.install(time="2026-12-07T10:00:00+02:00")
    pg.goto(src.as_uri() + "#tracker"); pg.wait_for_timeout(3500)
    d = pg.evaluate(JS); b.close()
f = repo / "packages/mocks/data/program-counts.json"
f.write_text(json.dumps(d, separators=(",", ":"), ensure_ascii=False))
print(json.dumps(d["ce"]["counts"].get("ceTrack")), list(d["ce"]["counts"]), list(d["sa"]["counts"]), len(d["sa"]["programs"]))
