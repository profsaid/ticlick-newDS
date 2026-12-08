#!/usr/bin/env python3
"""Visual check: a Storybook story vs the same element rendered by the prototype v1.0.0.

The prototype side runs the prototype's own render function (it returns an HTML string) inside the offline copy
(scripts/ref/proto-offline.html, made by proto-offline.py), so both sides use the same fonts and CSS.

Usage:
  python3 -I scripts/compare.py --story atoms-button--primary \
      --proto "`<button class=\"btn btn-p\">${ic('add',20)}Add Leads</button>`" --out out/compare/button-primary
  Options:
    --setup "<js>"     run before --proto in the prototype page (e.g. navigate: location.hash='#leads')
    --proto-sel CSS    screenshot this element of the live prototype page instead of rendering --proto
    --story-sel CSS    element inside the story (default: '#storybook-root > *')
    --width N          viewport width (default 1512)
Writes <out>-proto.png, <out>-story.png, <out>-side.png and prints the mismatch % (pixels that differ by > 24/255
after aligning top-left; sizes that differ are reported). Needs `npm run build-storybook` first.
"""
import argparse, pathlib, sys
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
import numpy as np

root = pathlib.Path(__file__).resolve().parent.parent
ap = argparse.ArgumentParser()
ap.add_argument("--story", required=True)
ap.add_argument("--proto")
ap.add_argument("--setup", default="")
ap.add_argument("--proto-sel")
ap.add_argument("--story-sel", default="#storybook-root > *")
ap.add_argument("--width", type=int, default=1512)
ap.add_argument("--wait", type=int, default=600, help="ms to wait after --setup (page switches need ~1800)")
ap.add_argument("--out", required=True)
ap.add_argument("--static", default="storybook-static", help="built Storybook folder")
a = ap.parse_args()
out = pathlib.Path(a.out)
out.parent.mkdir(parents=True, exist_ok=True)
proto_url = (root / "scripts/ref/proto-offline.html").as_uri()
import functools, http.server, threading
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(
    type("Q", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *x: None}), directory=str(root / a.static)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
story_url = f"http://127.0.0.1:{srv.server_address[1]}/iframe.html?id={a.story}&viewMode=story"

def offline(r):
    u = r.request.url
    return r.continue_() if (u.startswith("file:") or u.startswith("http://127.0.0.1")) else r.abort()

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": a.width, "height": 982})
    errs = []
    pg.on("pageerror", lambda e: errs.append("proto: " + str(e)))
    pg.route("**/*", offline)
    # v1.1.0: the status-bar bell cycles bell → tasks → exits every second (bellTick). Keep it on the first phase so captures are stable.
    pg.add_init_script("(() => { const si = window.setInterval; window.setInterval = (f, t, ...a) => (f && f.name === 'bellTick') ? 0 : si(f, t, ...a); })()")
    # v1.2.0: Tia's once-a-day peek ("n follow-ups are overdue…") pops over the page ~1 s after load. Captures never include it.
    pg.add_init_script("document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '#tia-peek{display:none!important}'; document.head.appendChild(s) })")
    pg.goto(proto_url + "#leads")
    pg.wait_for_timeout(1800)
    if a.setup:
        pg.evaluate("() => {" + a.setup + "}")
        pg.wait_for_timeout(a.wait)
    if a.proto_sel:
        el = pg.locator(a.proto_sel).first
    else:
        pg.evaluate("(h) => { document.body.innerHTML = '<div id=\"__cmp\" style=\"display:inline-block;padding:0\">' + h + '</div>'; document.body.style.background = '#fff' }",
                    pg.evaluate("() => " + a.proto))
        pg.wait_for_timeout(300)
        el = pg.locator("#__cmp > *").first
    el.screenshot(path=str(out) + "-proto.png")
    sp = b.new_page(viewport={"width": a.width, "height": 982})
    sp.on("pageerror", lambda e: errs.append("story: " + str(e)))
    sp.route("**/*", offline)
    # Same for the story: the React bell (NotificationBell) cycles with a 1 s interval; no other component uses one.
    sp.add_init_script("(() => { const si = window.setInterval; window.setInterval = (f, t, ...a) => t === 1000 ? 0 : si(f, t, ...a); })()")
    sp.goto(story_url)
    sp.wait_for_selector(a.story_sel, timeout=15000)
    sp.wait_for_timeout(500)
    sp.locator(a.story_sel).first.screenshot(path=str(out) + "-story.png")
    b.close()

def content(im):
    # crop to the drawn content (pixels that are not page white), so a full-width story root compares like for like
    d = np.asarray(ImageChops.difference(im, Image.new("RGB", im.size, "white"))).max(axis=2) > 8
    ys, xs = np.where(d)
    return im if not len(xs) else im.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
A = content(Image.open(str(out) + "-proto.png").convert("RGB"))
B = content(Image.open(str(out) + "-story.png").convert("RGB"))
W, H = max(A.width, B.width), max(A.height, B.height)
ca = Image.new("RGB", (W, H), "white"); ca.paste(A, (0, 0))
cb = Image.new("RGB", (W, H), "white"); cb.paste(B, (0, 0))
d = np.asarray(ImageChops.difference(ca, cb)).max(axis=2)
pct = float((d > 24).mean() * 100)
side = Image.new("RGB", (W * 2 + 12, H), (255, 0, 255)); side.paste(ca, (0, 0)); side.paste(cb, (W + 12, 0))
side.save(str(out) + "-side.png")
size = "same size" if A.size == B.size else f"SIZE proto {A.size} vs story {B.size}"
print(f"{out.name}: mismatch {pct:.2f}% · {size}" + ("" if not errs else " · errors: " + "; ".join(errs[:3])))
sys.exit(0)
