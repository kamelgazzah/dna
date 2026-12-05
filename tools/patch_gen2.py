import pathlib, sys
sp = pathlib.Path(sys.argv[1])
p = sp / "gen_pages.py"
g = p.read_text(encoding="utf-8")

def rep(old, new):
    global g
    assert old in g, old[:80]
    g = g.replace(old, new, 1)

rep('import re, sys, pathlib, html\n',
    'import re, sys, pathlib, html\nsys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))\nimport articles_data as ART\n')
# Medium article now lives in the "My articles" section
rep('''   (None, "Searching for My Origins: How a DNA Test Revealed Hidden Connections Across Continents", "https://medium.com/@kamelgazzah/searching-for-my-origins-how-a-dna-test-revealed-hidden-connections-across-continents-4ae9c61098fe", "medium.com")],''',
    '''   ],''')
rep('''        <p class="page-intro">{t["res_intro"]}</p>

        <section>
            <h2>{t["about_h"]}</h2>''',
    '''        <p class="page-intro">{t["res_intro"]}</p>

{ART.section(sfx)}

        <section>
            <h2>{t["about_h"]}</h2>''')
rep('''            <a class="btn btn-outline" href="https://www.theytree.com/map/J-L192" target="_blank" rel="noopener">{t["ytree_btn"]}</a>
        </div>
    </main>\'\'\'''',
    '''            <a class="btn btn-outline" href="https://www.theytree.com/map/J-L192" target="_blank" rel="noopener">{t["ytree_btn"]}</a>
        </div>
{ART.read_also("bmac", sfx)}
    </main>\'\'\'''')
p.write_text(g, encoding="utf-8")
print("gen_pages patched")
