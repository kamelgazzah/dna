import pathlib, sys
sp = pathlib.Path(sys.argv[1])
g = (sp / "gen_pages.py").read_text(encoding="utf-8")
part = (sp / "privacy_part.py").read_text(encoding="utf-8")

def rep(old, new):
    global g
    assert old in g, old
    g = g.replace(old, new, 1)

rep('BARE_EN = {"index", "ijbic_paper_msaken", "j_l192", "jl192_map"}',
    'BARE_EN = {"index", "ijbic_paper_msaken", "j_l192", "jl192_map", "privacy"}')
rep('                    location.replace(', '                    window.__langRedirect = true;\n                    location.replace(')
rep('    <script src="js/analytics.js"></script>\n</head>', '    <script src="js/analytics.js"></script>\n    <script src="js/track.js" defer></script>\n</head>')
rep('        ("ijbic_paper_msaken", "0.8"), ("j_l192", "0.7"), ("jl192_map", "0.6")]',
    '        ("ijbic_paper_msaken", "0.8"), ("j_l192", "0.7"), ("jl192_map", "0.6"), ("privacy", "0.3")]')
rep("# 3) sitemap", part + "\n# 3) sitemap")
# privacy pages are generated: keep them out of the nav pass
rep('generated = {url(f, s) for f in ("j_l192", "ijbic_paper_msaken", "jl192_map") for s, _, _ in LANGS}',
    'generated = {url(f, s) for f in ("j_l192", "ijbic_paper_msaken", "jl192_map", "privacy") for s, _, _ in LANGS}')
(sp / "gen_pages.py").write_text(g, encoding="utf-8")
print("patched")
