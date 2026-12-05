NEW = {
 "en": dict(lead="A personal DNA research journey — from a magazine article read in China to a paternal ancestor shared across continents.",
   stats=[("~6,000","yrs","Age of J-L192"),("L271","","SNP unique to Msaken"),("3,000+","yrs","Ancestor shared with the Salar"),("5","","Languages")],
   about_btn="About the project", close="Close", tiles_label="Explore the research"),
 "fr": dict(lead="Une quête ADN personnelle — d’un article lu en Chine à un ancêtre paternel commun partagé entre continents.",
   stats=[("~6 000","ans","Âge de J-L192"),("L271","","SNP propre à Msaken"),("3 000+","ans","Ancêtre commun avec les Salars"),("5","","Langues")],
   about_btn="À propos du projet", close="Fermer", tiles_label="Explorer la recherche"),
 "ar": dict(lead="رحلة بحث شخصية في الحمض النووي — من مقال قرأته في الصين إلى جدّ أبوي مشترك عبر القارات.",
   stats=[("~6000","سنة","عمر J-L192"),("L271","","طفرة خاصة بمساكن"),("+3000","سنة","جدّ مشترك مع السالار"),("5","","لغات")],
   about_btn="حول المشروع", close="إغلاق", tiles_label="استكشف البحث"),
 "zh": dict(lead="一段个人 DNA 研究之旅——从在中国读到的一篇杂志文章，到跨越大陆的共同父系祖先。",
   stats=[("~6000","年","J-L192 年龄"),("L271","","马萨肯特有 SNP"),("3000+","年","与撒拉族的共同祖先"),("5","","种语言")],
   about_btn="关于本项目", close="关闭", tiles_label="探索研究"),
 "tr": dict(lead="Kişisel bir DNA araştırma yolculuğu — Çin’de okunan bir makaleden kıtalar arası ortak bir baba soyu atasına.",
   stats=[("~6.000","yıl","J-L192’nin yaşı"),("L271","","Msaken’e özgü SNP"),("3.000+","yıl","Salarlarla ortak ata"),("5","","Dil")],
   about_btn="Proje hakkında", close="Kapat", tiles_label="Araştırmayı keşfedin"),
}
for _k, _v in NEW.items():
    L[_k].update(_v)


def body(d):
    s = d["sfx"]
    h = lambda k: HREF[k].format(s=s)
    nav = "\n".join(f'            <li><a href="{h(k)}">{t}</a></li>' for k, t, _ in d["cards"])
    stats = "\n".join(
        f'                        <div><dt>{v}{" <small>"+u+"</small>" if u else ""}</dt><dd>{lbl}</dd></div>'
        for v, u, lbl in d["stats"])
    tiles = "\n".join(f'''                    <a class="tile" href="{h(k)}">
                        <span class="tile-icon" aria-hidden="true"><svg viewBox="0 0 24 24">{ICONS[k]}</svg></span>
                        <h3>{t}</h3>
                        <p>{p}</p>
                    </a>''' for k, t, p in d["cards"])
    about = "\n".join(f"                    <p>{p}</p>" for p in d["about"])
    tl = "\n".join(f'''            <li>
                <span class="when">{w}</span>
                <h4>{t}</h4>
                <p>{p}</p>
            </li>''' for w, t, p in d["tl"])
    return f'''<body class="home-page">
    <a class="skip-link" href="#content">Skip to content</a>
    <div id="header"></div>

    <nav>
        <ul>
{nav}
        </ul>
    </nav>

    <main class="home" id="content">
        <section class="hero">
            <canvas class="hero-helix" id="helix" aria-hidden="true"></canvas>
            <div class="container hero-grid">
                <div class="hero-text">
                    <p class="eyebrow"><span class="dot"></span>{d["eyebrow"]}</p>
                    <h1>{d["h1"]}</h1>
                    <p class="lead">{d["lead"]}</p>
                    <div class="hero-cta">
                        <a class="btn btn-primary" href="{h("search")}">{d["cta1"]} {ARROW}</a>
                        <a class="btn btn-ghost" href="{h("paper")}">{d["cta2"]}</a>
                        <button class="btn btn-ghost btn-about" type="button" data-open-about>{d["about_btn"]}</button>
                    </div>
                    <dl class="hero-stats">
{stats}
                    </dl>
                </div>
                <nav class="tiles" aria-label="{d["tiles_label"]}">
{tiles}
                </nav>
            </div>
        </section>
    </main>

    <dialog class="about-dialog" id="aboutDialog" aria-labelledby="aboutTitle">
        <button class="dialog-close" type="button" data-close-about aria-label="{d["close"]}">&times;</button>
        <div class="dialog-inner">
            <div class="dialog-head">
                <img src="img/door.png" alt="Msaken — door illustration" loading="lazy">
                <div>
                    <h2 id="aboutTitle">{d["about_h"]}</h2>
{about}
                    <ul class="chips">
                        <li>Y-DNA</li><li>J-L192</li><li>J-L271</li><li>R1a1</li><li>mtDNA</li><li>Autosomal DNA</li>
                    </ul>
                </div>
            </div>
            <h3 class="tl-title">{d["tl_h"]}</h3>
            <ol class="timeline">
{tl}
            </ol>
            <div class="cta-band">
                <div>
                    <h3>{d["cta_h"]}</h3>
                    <p>{d["cta_p"]}</p>
                </div>
                <a class="btn btn-primary" href="https://www.facebook.com/groups/msaken.dna" target="_blank" rel="noopener">{d["cta_btn"]} {ARROW}</a>
            </div>
        </div>
    </dialog>

    <footer class="home-footer">
        <div class="container">
            <p>&copy; <span id="year">2026</span> Kemal Al Gazzah — {d["rights"]}</p>
            <p><button class="link-btn" type="button" data-open-about>{d["about_btn"]}</button> · Msaken, Tunisia</p>
        </div>
    </footer>

    <script>
        menu();
    </script>
</body>

</html>
'''


for code, d in L.items():
    p = ROOT / d["file"]
    src = p.read_text(encoding="utf-8")
    head_end = src.index("<body")
    p.write_text(src[:head_end] + body(d), encoding="utf-8", newline="\n")
    print("wrote", p.name)
