"""Add js/track.js to the hand-made pages and flag the language redirect."""
import re, sys, pathlib
ROOT = pathlib.Path(sys.argv[1])
for p in sorted(ROOT.glob("*.html")):
    if not re.match(r"^(index|intro|search|salar)(_(en|fr|ar|cn|tur))?\.html$", p.name):
        continue
    s = orig = p.read_text(encoding="utf-8")
    if "js/track.js" not in s:
        s, n = re.subn(r'(<script src="js/analytics\.js"></script>)', r'\1\n    <script src="js/track.js" defer></script>', s, count=1)
        if n == 0:
            s = s.replace("</head>", '    <script src="js/track.js" defer></script>\n</head>', 1)
    if "location.replace(" in s and "__langRedirect" not in s:
        s = s.replace("                    location.replace(", "                    window.__langRedirect = true;\n                    location.replace(", 1)
    if s != orig:
        p.write_text(s, encoding="utf-8", newline="\n")
        print("patched", p.name)
