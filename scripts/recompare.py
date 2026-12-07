#!/usr/bin/env python3
"""Re-run every compare listed in docs/compare/<batch>.json against a Storybook build.
JSON: [{"story","proto","setup"?,"protoSel"?,"storySel"?,"mismatch"?,"note"?}, …]
Usage: python3 -I scripts/recompare.py docs/compare/batch-2b.json [--static storybook-static] [-j 2]"""
import json, re, sys, subprocess, pathlib, argparse, concurrent.futures as cf
root = pathlib.Path(__file__).resolve().parent.parent
ap = argparse.ArgumentParser(); ap.add_argument("json"); ap.add_argument("--static", default="storybook-static"); ap.add_argument("-j", type=int, default=2)
a = ap.parse_args()
rows = json.loads(pathlib.Path(a.json).read_text())
batch = pathlib.Path(a.json).stem
def run(ir):
    i, r = ir
    cmd = [sys.executable, "-I", str(root / "scripts/compare.py"), "--static", a.static, "--story", r["story"],
           "--out", f"out/recompare/{batch}/{i:03d}-{r['story']}"]
    if r.get("proto"): cmd += ["--proto", r["proto"]]
    if r.get("setup"): cmd += ["--setup", r["setup"]]
    if r.get("protoSel"): cmd += ["--proto-sel", r["protoSel"]]
    if r.get("storySel"): cmd += ["--story-sel", r["storySel"]]
    if r.get("wait"): cmd += ["--wait", str(r["wait"])]
    if r.get("width"): cmd += ["--width", str(r["width"])]
    p = subprocess.run(cmd, cwd=root, capture_output=True, text=True)
    err = p.stderr.strip().splitlines()
    return r, (p.stdout.strip() or (err[-1] if err else "no output"))
ok = 0
for r, out in cf.ThreadPoolExecutor(a.j).map(run, list(enumerate(rows))):
    m = re.search(r"mismatch ([\d.]+)%", out)
    good = bool(m) and float(m.group(1)) <= 2 and "SIZE" not in out
    ok += good
    print(("OK  " if good else "XX  ") + out + ("" if good or not r.get("note") else "  · agent note: " + r["note"]))
print(f"{ok}/{len(rows)} within 2 % and same size")
