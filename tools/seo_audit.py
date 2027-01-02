"""SEO check of the static site (read only): titles, descriptions, canonical addresses, hreflang, headings, images,
sitemap. Usage: python tools/seo_audit.py .   (run tools/seo_build.py . first, so that sitemap.xml is up to date)

Thresholds: title <= 70 characters, description 50-170 (Chinese: no lower limit, the characters are wider).
JSON-LD is not checked here: tools/seo_build.py adds it in the GitHub Action to every page that has none.
Exit code 1 when a problem is found (usable in a check before committing).
"""
import sys, os, re, json, glob, collections
sys.stdout.reconfigure(encoding='utf-8')
root = sys.argv[1] if len(sys.argv) > 1 else '.'
os.chdir(root)
skip = {'header.html','menu.html','menu_en.html','template.html','test.html'}
pages = sorted(p for p in glob.glob('*.html') if p not in skip and not p.startswith('google'))
sm = set(re.findall(r'<loc>https://kamelgazzah\.github\.io/dna/([^<]*)</loc>', open('sitemap.xml',encoding='utf-8').read()))
BASE='https://kamelgazzah.github.io/dna/'
issues = collections.defaultdict(list)
titles = collections.defaultdict(list); descs = collections.defaultdict(list)
hre = {}
for p in pages:
    h = open(p, encoding='utf-8').read()
    head = h.split('</head>')[0]
    def has(rx): return re.search(rx, head, re.I|re.S)
    t = has(r'<title>(.*?)</title>'); t = t.group(1).strip() if t else ''
    if not t: issues['pas de <title>'].append(p)
    elif len(t) > 70: issues['titre > 70 car.'].append(f'{p} ({len(t)})')
    titles[t].append(p)
    d = re.findall(r'<meta\s+name="description"\s+content="([^"]*)"', head, re.I)
    if not d: issues['pas de meta description'].append(p)
    else:
        if len(d) > 1: issues['plusieurs meta description'].append(p)
        if len(d[0]) > 170: issues['description > 170 car.'].append(f'{p} ({len(d[0])})')
        if len(d[0]) < 50 and not p.endswith('_cn.html'): issues['description < 50 car.'].append(f'{p} ({len(d[0])})')
        descs[d[0]].append(p)
    c = re.findall(r'<link\s+rel="canonical"\s+href="([^"]*)"', head, re.I)
    if not c: issues['pas de canonical'].append(p)
    elif c[0] != BASE + p: issues['canonical différent de l’adresse'].append(f'{p} -> {c[0]}')
    hl = re.findall(r'<link\s+rel="alternate"\s+hreflang="([^"]+)"\s+href="([^"]*)"', head, re.I)
    hre[p] = {k: v.replace(BASE,'') for k, v in hl}
    if not hl: issues['pas de hreflang'].append(p)
    elif 'x-default' not in hre[p]: issues['pas de hreflang x-default'].append(p)
    if not has(r'<html[^>]*\blang='): issues['<html> sans lang'].append(p)
    if not has(r'property="og:image"'): issues['pas d’og:image'].append(p)
    if not has(r'name="viewport"'): issues['pas de viewport'].append(p)
    body = h.split('</head>',1)[-1]
    n1 = len(re.findall(r'<h1[\s>]', body, re.I))
    if n1 == 0: issues['aucun h1'].append(p)
    if n1 > 1: issues['plusieurs h1'].append(f'{p} ({n1})')
    imgs = re.findall(r'<img\b[^>]*>', body, re.I)
    noalt = [i for i in imgs if not re.search(r'\balt=', i)]
    if noalt: issues['images sans alt'].append(f'{p} ({len(noalt)})')
    nodim = [i for i in imgs if not re.search(r'\bwidth=', i)]
    if nodim: issues['images sans width/height (CLS)'].append(f'{p} ({len(nodim)})')
    nolazy = [i for i in imgs if 'loading=' not in i]
    if len(nolazy) > 1: issues['images sans loading=lazy'].append(f'{p} ({len(nolazy)})')
    if p not in sm: issues['absente du sitemap'].append(p)
# reciprocal hreflang
for p, m in hre.items():
    for lang, tgt in m.items():
        if tgt not in hre:
            if not os.path.exists(tgt): issues['hreflang vers page inexistante'].append(f'{p} [{lang}] -> {tgt}')
            continue
        if p not in hre[tgt].values(): issues['hreflang non réciproque'].append(f'{p} -> {tgt}')
for t, ps in titles.items():
    if len(ps) > 1 and t: issues['titres en double'].append(f'{len(ps)} pages: {", ".join(ps)}')
for d, ps in descs.items():
    if len(ps) > 1: issues['descriptions en double'].append(f'{len(ps)} pages: {", ".join(ps)}')
for s in sorted(sm):
    if not os.path.exists(s): issues['sitemap -> page inexistante'].append(s)
big = [(f, os.path.getsize(f)//1024) for f in glob.glob('img/**/*.*', recursive=True) if os.path.getsize(f) > 300*1024 and not re.search(r'[\\/]share[\\/][^\\/]+\.png$', f)]   # img/share/*.png: backgrounds of the share cards, never downloaded by visitors
for f,k in sorted(big, key=lambda x:-x[1]): issues['images > 300 Ko'].append(f'{f} ({k} Ko)')
print(len(pages), 'pages auditées,', sum(len(v) for v in issues.values()), 'remarque(s)')
for k, v in issues.items():
    print(f'\n## {k} : {len(v)}')
    for x in v[:12]: print('  -', x)
    if len(v) > 12: print('  … +', len(v)-12)
sys.exit(1 if issues else 0)
