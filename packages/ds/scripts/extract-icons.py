#!/usr/bin/env python3
"""Extract every icon of the prototype v1.0.0 into src/icons/registry.json, rendered by the prototype's own
icon functions (ic, mi, vx, tci bold/linear, fgi, fcIcon), so the SVG is exactly what the prototype draws.

Registry keys are namespaced by source:
  v:<name>    Vuesax icons taken from Figma (prototype `V`, drawn by ic())
  vx:<name>   Vuesax stroke set (prototype `VX`, drawn by vx())
  tc:<name>   Ticlick iconset, linear (prototype `TCL`, tci())
  tcb:<name>  Ticlick iconset, bold (prototype `TCB`, tci(..., bold))
  mb:<name>   Vuesax bold icons of the active side-menu item (prototype `MB`, miB())
  fg:<name>   chat icons (prototype `FGI`, fgi())
  ft:<name>   field-type icons (prototype `FC_ICO`, fcIcon())
  p:<name>    legacy fallback set (prototype `P`, icOld()) — only names not covered above
Aliases (prototype ALIAS / MIMAP / NPI) are kept in "aliases", with the rotation of ROT.
Identical drawings across sources are listed in "duplicates" (same normalised SVG body).

Usage: python3 -I scripts/extract-icons.py <prototype index.html> <out registry.json>
"""
import json, sys, re, hashlib, pathlib
from playwright.sync_api import sync_playwright

src = pathlib.Path(sys.argv[1]).resolve()
out = pathlib.Path(sys.argv[2])

JS = r"""
() => {
  const r = {}, add = (k, svg) => { if (svg) r[k] = svg; };
  Object.keys(V).forEach(n => add('v:' + n, ic(n, 24)));
  Object.keys(VX).forEach(n => add('vx:' + n, vx(n, 24)));
  Object.keys(TCL).forEach(n => add('tc:' + n, tci(n, 24)));
  Object.keys(TCB).forEach(n => add('tcb:' + n, tci(n, 24, 'currentColor', true)));
  Object.keys(MB).forEach(n => add('mb:' + n, miB(n, 24)));
  Object.keys(FGI).forEach(n => add('fg:' + n, fgi(n, 24)));
  Object.keys(FC_ICO).forEach(n => add('ft:' + n, fcIcon(n, 24)));
  Object.keys(P).forEach(n => add('p:' + n, icOld(n, 24)));
  return { icons: r, alias: ALIAS, rot: ROT, mimap: MIMAP, npi: NPI };
}
"""

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page()
    pg.route("**/*", lambda route: route.abort() if not route.request.url.startswith("file:") else route.continue_())
    pg.goto(src.as_uri(), wait_until="domcontentloaded")
    pg.wait_for_timeout(1500)
    data = pg.evaluate(JS)
    b.close()

def body(svg):
    m = re.search(r"<svg[^>]*>(.*)</svg>", svg, re.S)
    inner = m.group(1) if m else svg
    return re.sub(r"\s+", " ", inner).strip()

def attrs(svg):
    m = re.search(r"<svg([^>]*)>", svg, re.S)
    a = dict(re.findall(r'([\w:-]+)="([^"]*)"', m.group(1))) if m else {}
    return {k: a[k] for k in ("viewBox", "fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin") if k in a}

icons, seen, dups = {}, {}, {}
for k, svg in data["icons"].items():
    b_ = body(svg)
    a = attrs(svg)
    h = hashlib.sha1((json.dumps(a, sort_keys=True) + b_).encode()).hexdigest()[:12]
    if h in seen:
        dups.setdefault(seen[h], []).append(k)
    else:
        seen[h] = k
    icons[k] = {"a": a, "b": b_}

aliases = {}
for n, t in data["alias"].items():
    aliases["v:" + n] = {"to": "v:" + t, "rotate": data["rot"].get(n, 0)}
for n, t in data["mimap"].items():
    aliases["v:" + n] = aliases.get("v:" + n) or {"to": "v:" + t, "rotate": 0}

reg = {
    "source": "prototype v1.0.0 (ticlick-programs main 68fa731)",
    "count": len(icons),
    "unique": len(seen),
    "icons": icons,
    "aliases": aliases,
    "duplicates": dups,
}
out.write_text(json.dumps(reg, ensure_ascii=False, indent=0), encoding="utf-8")
by = {}
for k in icons:
    by[k.split(":")[0]] = by.get(k.split(":")[0], 0) + 1
print("icons", len(icons), "unique", len(seen), by, "aliases", len(aliases))
