#!/usr/bin/env python3
"""What the bulk bar's Export writes for the Cultural Exchange tables (packages/mocks/data/ce-export__<key>.json), every program together, in the prototype's order:
`{cols: [label, …], rows: [[id, value, …], …]}`. The prototype's `exportCsv` writes the record's own field where it has one (ISO dates, `200`, `0`) and the cell's text
otherwise, so the file cannot be rebuilt from the drawn cells. Run from the repo root:  python3 -I packages/mocks/scripts/extract-ce-export.py"""
import json, pathlib
from playwright.sync_api import sync_playwright

repo = pathlib.Path(__file__).resolve().parents[3]
src = repo / "packages/ds/scripts/ref/proto-offline.html"
ROUTE = {"ceTrack": "tracker", "cePlace": "placements", "ceDocs": "documents", "ceAll": "all-participants", "ceApps": "applications"}
JS = r"""key=>{
 const tabs=key==='ceTrack'?['Profile','Ticket','Interview','Visa','Travel']:[null],cols=[],out=new Map();
 for(const t of tabs){if(t&&t!=='Profile'){S.ceStg.ceTrack=t;render()}
  const add=COLS[key].filter(c=>c.k!=='act'&&c.k!=='enr'&&!(S.colHide[key]||new Set()).has(c.k)).map(c=>[String(c.label).replace(/<[^>]+>/g,''),c]).filter(([l])=>!cols.includes(l));
  cols.push(...add.map(([l])=>l));
  /* read at once, as the export of that tab does */
  for(const r of S.T[key]){if(!out.has(r.id))out.set(r.id,[r.id]);out.get(r.id).push(...add.map(([,c])=>{const v=String(cellText(c,r)??'').replace(/\s+/g,' ').trim();return v==='—'?'':v}))}}
 return {cols,rows:[...out.values()]}}"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
    for key, route in ROUTE.items():
        pg = b.new_page(viewport={"width": 1512, "height": 982}, reduced_motion="reduce")
        pg.clock.install(time="2026-12-07T10:00:00+02:00")
        pg.goto(src.as_uri() + "#knowledge-center")
        pg.clock.run_for(2000)
        pg.evaluate("r=>{location.hash=r}", "#" + route)
        pg.clock.run_for(3000)
        data = pg.evaluate(JS, key)
        out = repo / f"packages/mocks/data/ce-export__{key}.json"
        out.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n")
        print(key, len(data["rows"]), len(data["cols"]), out.stat().st_size)
        pg.close()
    b.close()
