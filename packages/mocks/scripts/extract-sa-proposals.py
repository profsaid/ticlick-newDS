#!/usr/bin/env python3
"""Sample proposals and the participants of the Study Abroad app, added to packages/mocks/data/sa_finder__catalog.json.
Reads the JavaScript of the app embedded in the prototype (`#sa-src`) and evaluates its own sample functions with node.
Run from the repo root:  python3 -I packages/mocks/scripts/extract-sa-proposals.py"""
import json, pathlib, re, subprocess

repo = pathlib.Path(__file__).resolve().parents[3]
src = (repo / "packages/ds/scripts/ref/proto-src.html").read_text()
app = json.loads(re.search(r'<script[^>]*id="sa-src"[^>]*>(.*?)</script>', src, re.S).group(1))["app"]
people = re.search(r"^const PARTICIPANTS = \[.*?^\];", app, re.S | re.M).group(0)
proposals = re.search(r"^function sampleProposals\(\) \{.*?^\}", app, re.S | re.M).group(0)
js = people + "\n" + proposals + "\nprocess.stdout.write(JSON.stringify([PARTICIPANTS, sampleProposals()]))"
participants, sample = json.loads(subprocess.check_output(["node", "-e", js]))
f = repo / "packages/mocks/data/sa_finder__catalog.json"
data = json.loads(f.read_text())
data["participants"] = [{"id": p["id"], "applying": p.get("applying"), "program": p["program"]} for p in participants]
data["proposals"] = sample
f.write_text(json.dumps(data, ensure_ascii=False, indent=0, separators=(",", ":")))
print(len(data["participants"]), "participants,", len(sample), "proposals")
