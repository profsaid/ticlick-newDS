#!/usr/bin/env python3
"""Re-run every compare recorded in docs/compare/<batch>.md against a Storybook build.
Rows: | story id | ``prototype expression`` | mismatch % | note |  (expression starting with '<' = HTML template).
Usage: python3 -I scripts/recompare.py docs/compare/batch-1a.md [--static storybook-static] [-j 4]
Prints one line per story and a summary; does not edit the md file."""
import re, sys, subprocess, pathlib, argparse, concurrent.futures as cf
root = pathlib.Path(__file__).resolve().parent.parent
ap = argparse.ArgumentParser(); ap.add_argument("md"); ap.add_argument("--static", default="storybook-static"); ap.add_argument("-j", type=int, default=4)
a = ap.parse_args()
rows = []
for line in pathlib.Path(a.md).read_text().splitlines():
    m = re.match(r"\|\s*([a-z0-9-]+--[a-z0-9-]+)\s*\|\s*``?(.+?)``?\s*\|", line)
    if m:
        sid, ex = m.group(1), m.group(2).strip()
        if ex.startswith("<"):
            ex = "`" + ex + "`"
        rows.append((sid, ex))
batch = pathlib.Path(a.md).stem
def run(r):
    sid, ex = r
    p = subprocess.run([sys.executable, "-I", str(root / "scripts/compare.py"), "--static", a.static, "--story", sid, "--proto", ex,
                        "--out", f"out/recompare/{batch}/{sid}"], cwd=root, capture_output=True, text=True)
    err = p.stderr.strip().splitlines()
    return sid, (p.stdout.strip() or (err[-1] if err else "no output"))
res = list(cf.ThreadPoolExecutor(a.j).map(run, rows))
ok = 0
for sid, out in res:
    m = re.search(r"mismatch ([\d.]+)%", out)
    good = bool(m) and float(m.group(1)) <= 2 and "SIZE" not in out
    ok += good
    print(("OK  " if good else "XX  ") + out)
print(f"{ok}/{len(res)} within 2 % and same size")
