#!/usr/bin/env python3
"""School-application sub-rows of `#sa/applications` (packages/mocks/data/sa-subrows__<program>.json): for every student the nested table the prototype opens under the row chevron
(`saTog`, 14 columns), as the same cell descriptors extract.py writes. One file per Study Abroad program plus All programs. Relative dates frozen at 7 Dec 2026.
Run from the repo root:  python3 -I packages/mocks/scripts/extract-sa-subrows.py [program …]"""
import json, pathlib, re, sys, importlib.util
from playwright.sync_api import sync_playwright

repo = pathlib.Path(__file__).resolve().parents[3]
spec = importlib.util.spec_from_file_location("extract", repo / "packages/mocks/scripts/extract.py")
ex = importlib.util.module_from_spec(spec); spec.loader.exec_module(ex)
src = repo / "packages/ds/scripts/ref/proto-offline.html"
slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
head = ex.JS.split("const [route,tab]=opts;")[0]  # the `desc(td)` cell reader of extract.py
JS = head + r"""
const cols=[]; const rows={};
document.querySelectorAll('tr.sa-sub[data-for]').forEach(tr=>{
  const tb=tr.querySelector('table.sa-st'); if(!tb) return;
  if(!cols.length){const cg=[...tb.querySelectorAll('colgroup col')];[...tb.querySelectorAll('thead th')].forEach((th,i)=>cols.push({label:T(th.innerText),w:parseInt(cg[i]&&cg[i].style.width)||th.offsetWidth}));}
  rows[tr.dataset.for]=[...tb.querySelectorAll('tbody tr[data-ua]')].map(r=>({id:r.dataset.ua,cells:[...r.children].map(desc)}));
});
return {cols,rows};
}
"""
def fix(c):
    """The few cells extract.py leaves as `raw`: the school-program name, one-line `leading-tight` cells, the counsellor and the review button."""
    if c["k"] != "raw": return c
    h = c.get("html", ""); t = c["t"]
    if h.startswith('<div class="sa-pn'):
        sp = re.findall(r"<span class=\"([^\"]*)\">([^<]*)</span>", h)
        return {"k": "two", "a": sp[0][1], "b": sp[1][1] if len(sp) > 1 else "", "cls": sp[0][0], "cb": sp[1][0] if len(sp) > 1 else "sub2"}
    if h.startswith('<div class="leading-tight"><span class="cell">'): return {"k": "txt", "t": t, "cls": "cell"}
    if 'rounded-full' in h and 'truncate' in h: return {"k": "fc", "fc": "assigned", "ty": "single", "lab": "Counsellor", "v": t, "tags": [], "pcls": "", "copy": False}
    if h.startswith("<button"): return {"k": "next", "t": t}
    return c

with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1512, "height": 982})
    pg.clock.install(time="2026-12-07T10:00:00+02:00")
    pg.goto(src.as_uri() + "#sa/applications"); pg.wait_for_timeout(3500)
    progs = ['All programs'] + [x for x in pg.evaluate("()=>SA_PROGS") if x != 'All programs']
    for prog in (sys.argv[1:] or progs):
        pg.evaluate("a=>{S.sa.prog=a;S.ua.tab='All';PS.saApps=3000;PG.saApps=1;S.saOpen=new Set(S.T.saApps.filter(r=>a==='All programs'||r.program===a).map(r=>r.id));render()}", prog); pg.wait_for_timeout(6000 if prog == 'All programs' else 2500)
        d = pg.evaluate(JS, ["sa/applications", "All"])
        kinds = {}
        for rs in d["rows"].values():
            for r in rs:
                r["cells"] = [fix(c) for c in r["cells"]]
                for c in r["cells"]: kinds[c["k"]] = kinds.get(c["k"], 0) + 1
        f = repo / f"packages/mocks/data/sa-subrows__{slug(prog)}.json"
        f.write_text(json.dumps(d, separators=(",", ":"), ensure_ascii=False))
        print(prog, len(d["rows"]), "students", sum(len(x) for x in d["rows"].values()), "sub-rows", kinds, round(f.stat().st_size / 1000), "KB")
    b.close()
