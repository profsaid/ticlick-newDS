#!/usr/bin/env python3
"""Make an offline copy of the prototype v1.0.0 for visual comparison: Tailwind CDN → compiled Tailwind 3.4.19
(same config), Flowbite CSS and Poppins from node_modules. Output: scripts/ref/proto-offline.html (+ tw.css).

Usage: python3 -I scripts/proto-offline.py <prototype index.html>
"""
import re, sys, pathlib, subprocess, json
root = pathlib.Path(__file__).resolve().parent.parent
src = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")
ref = root / "scripts" / "ref"
ref.mkdir(exist_ok=True)
(ref / "proto-src.html").write_text(src, encoding="utf-8")
cfg = re.search(r"tailwind\.config\s*=\s*(\{.*?\});\s*</script>", src, re.S).group(1)
(ref / "tw.config.cjs").write_text(
    "module.exports = Object.assign(" + cfg + ", { content: [" + json.dumps(str(ref / "proto-src.html")) + "] });\n",
    encoding="utf-8")
(ref / "tw.in.css").write_text("@tailwind base;\n@tailwind components;\n@tailwind utilities;\n")
subprocess.run(["npx", "tailwindcss", "-c", str(ref / "tw.config.cjs"), "-i", str(ref / "tw.in.css"), "-o", str(ref / "tw.css")],
               cwd=root, check=True, capture_output=True)
nm = next(d / "node_modules" for d in (root, root.parent.parent) if (d / "node_modules" / "flowbite").exists())  # workspace: packages are hoisted to the repo root
fonts = "".join(f'<link rel="stylesheet" href="{(nm / "@fontsource/poppins" / f).as_uri()}">' for f in ["400.css", "400-italic.css", "500.css", "600.css"])
out = src
out = re.sub(r'<script src="https://cdn\.tailwindcss\.com"></script>\s*', "", out, count=1)
out = re.sub(r"<script>\s*tailwind\.config\s*=.*?</script>", "", out, count=1, flags=re.S)
out = out.replace('<link href="https://cdn.jsdelivr.net/npm/flowbite@2.5.2/dist/flowbite.min.css" rel="stylesheet">',
                  f'<link rel="stylesheet" href="{(nm / "flowbite/dist/flowbite.min.css").as_uri()}">')
out = re.sub(r'<link[^>]*fonts\.googleapis\.com/css2[^>]*>', fonts, out, count=1)
out = out.replace("</head>", f'<link rel="stylesheet" href="{(ref / "tw.css").as_uri()}">\n</head>', 1)
# no analytics offline
out = re.sub(r"<script[^>]*>[^<]*clarity[^<]*</script>", "", out, flags=re.S | re.I)
(ref / "proto-offline.html").write_text(out, encoding="utf-8")
print("ok", (ref / "tw.css").stat().st_size, "bytes tailwind")
