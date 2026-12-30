#!/usr/bin/env python3
"""Seeds of the invoice ledger (prototype `build(r)`, the Refund / Void invoice layer) → packages/mocks/data/ledger-seeds.json.
`ce`: every Cultural Exchange record in the prototype's order, as [id, name, program, stage, assigned, invoice, total, paid, status];
`total` / `paid` are the tracker's original numbers (`invAmt0`). `ca`: the Applications / All Participants records (`CA…`), same columns. `sa`: the 14 Study Abroad applications Accounting lists (`recs()`), with their `lastActiveSA`.
Read on a fresh page, before any ledger is built (building one changes `r.assigned` of some exited records).
Run from the repo root:  python3 -I packages/mocks/scripts/extract-ledger.py"""
import json, pathlib
from playwright.sync_api import sync_playwright

repo = pathlib.Path(__file__).resolve().parents[3]
src = repo / "packages/ds/scripts/ref/proto-offline.html"
JS = """()=>{window.__sa?.seed?.();
 const seed=rows=>rows.map(r=>{const i=+String(r.id).replace(/\\D/g,'')||0;
   const tot=r.total!=null?r.total:1000+(i%4)*500;
   const paid=r.total!=null?(r.paid!=null?r.paid:(r.invoice==='Paid'?r.total:0)):r.invoice==='Paid'?tot:r.invoice==='Partially Paid'?Math.round(tot*(.3+(i%3)*.2)/100)*100:0;
   return [r.id,r.name,r.program,r.stage,r.assigned||'',r.invoice||'',tot,paid,r.pstat||'Active']});
 const ce=seed(S.T.ceTrack||[]),ca=seed(S.T.ceApps||[]);
 const sa=[],seen=new Set();
 const lastActive=r=>!S.T.saSch.some(y=>y!==r&&y.name===r.name&&y.program===r.program&&y.pst!=='Exited');
 (S.T.saSch||[]).forEach(r=>{const k=(r.stuId||r.name)+'|'+r.program;if(seen.has(k)||sa.length>=14)return;if(r.pst==='Exited'&&!lastActive(r))return;seen.add(k);
   sa.push({id:r.id,stuId:r.stuId||'',name:r.name,school:r.school,program:r.program,assigned:r.assigned||'',pst:r.pst,lastActive:lastActive(r)})});
 return {ce,ca,sa}}"""

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome"); pg = b.new_page(viewport={"width": 1512, "height": 982})
    pg.clock.install(time="2026-12-07T10:00:00+02:00")
    pg.goto(src.as_uri() + "#knowledge-center"); pg.wait_for_timeout(2500)
    d = pg.evaluate(JS)
    f = repo / "packages/mocks/data/ledger-seeds.json"
    f.write_text(json.dumps(d, separators=(",", ":"), ensure_ascii=False))
    print(len(d["ce"]), len(d["sa"]), round(f.stat().st_size / 1000), "KB")
    b.close()
