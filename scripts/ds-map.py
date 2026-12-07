#!/usr/bin/env python3
"""Map every `--raw-<hex>` colour to the nearest colour of the previous Ticlick design system
(ticlick-design-system.md: Ticlick primary / secondary / grey / side menu / app + Flowbite status palettes
blue, red, orange, yellow, green, teal, indigo, purple, pink). Writes src/styles/ds-map.json.
Usage: python3 -I scripts/ds-map.py <flowbite-colors.json>"""
import json, sys, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
pal = json.loads((root / "src/styles/palette.json").read_text())
fb = json.loads(pathlib.Path(sys.argv[1]).read_text())
ds = {}
for n, v in pal["palette"].items():
    f = n.split("-")[0]
    if f in ("primary", "secondary", "grey", "sidemenu", "app") and "-" in n:
        ds[n] = v.upper()
for fam in ["blue", "red", "orange", "yellow", "green", "teal", "indigo", "purple", "pink"]:
    for k, v in fb[fam].items():
        ds[f"{fam}-{k}"] = v.upper()
ds["white"] = "#FFFFFF"; ds["black"] = "#000000"

def lab(h):
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))
    def lin(c): return ((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92
    r, g, b = lin(r), lin(g), lin(b)
    x = (r * .4124 + g * .3576 + b * .1805) / .95047
    y = (r * .2126 + g * .7152 + b * .0722)
    z = (r * .0193 + g * .1192 + b * .9505) / 1.08883
    f = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    return (116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z)))

def de(a, b):
    A, B = lab(a), lab(b)
    return sum((p - q) ** 2 for p, q in zip(A, B)) ** .5

toks = (root / "src/styles/tokens.css").read_text()
raws = sorted(set(re.findall(r"--raw-([0-9a-f]{6}):", toks)))
out = {}
for r in raws:
    h = "#" + r.upper()
    best = min(ds, key=lambda n: de(h, ds[n]))
    out[r] = {"token": best, "hex": ds[best], "deltaE": round(de(h, ds[best]), 1)}
(root / "src/styles/ds-map.json").write_text(json.dumps({"ds": ds, "map": out}, indent=1))
for r, m in sorted(out.items(), key=lambda kv: -kv[1]["deltaE"]):
    print(f"#{r.upper()} → {m['token']:14} {m['hex']}  ΔE {m['deltaE']}")
