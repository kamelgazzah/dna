import sys, pathlib, re

ROOT = pathlib.Path(sys.argv[1])
PAGES = {"index.html": "index", "intro_en.html": "intro", "search_en.html": "search", "salar_en.html": "salar"}

TPL = """<head>
    <!-- Language redirect: browser language (or the visitor's saved choice) -> translated page; default English -->
    <script>
        (function () {
            try {
                var family = "%s";
                var map = { fr: "fr", ar: "ar", zh: "cn", tr: "tur" };
                var target = null;
                var pref = localStorage.getItem("langPref");
                if (pref) {
                    if (pref !== "en") target = pref;
                } else {
                    var langs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || "en"];
                    for (var i = 0; i < langs.length; i++) {
                        var c = String(langs[i] || "").slice(0, 2).toLowerCase();
                        if (c === "en") break;
                        if (map[c]) { target = map[c]; break; }
                    }
                }
                if (target && /^(fr|ar|cn|tur)$/.test(target)) {
                    location.replace((family === "index" ? "index_" : family + "_") + target + ".html" + location.search + location.hash);
                }
            } catch (e) { }
        })();
    </script>"""

for name, fam in PAGES.items():
    p = ROOT / name
    s = p.read_text(encoding="utf-8")
    if "langPref" in s:
        print("already", name); continue
    s, n = re.subn(r"<head>", TPL % fam, s, count=1)
    assert n == 1, name
    p.write_text(s, encoding="utf-8", newline="\n")
    print("added", name)
