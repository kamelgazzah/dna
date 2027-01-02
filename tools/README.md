# Outils de génération du site statique

Scripts Python (3.10+, bibliothèque standard uniquement) ayant servi à générer et corriger les pages multilingues.
Ils prennent tous **le dossier du dépôt en premier argument** : `python tools/<script>.py .`

> Les pages HTML du dépôt sont la référence : elles ont parfois été retouchées après génération.
> Relancer un générateur **écrase** les pages concernées — vérifier le `git diff` avant de committer.

| Script | Rôle |
|---|---|
| `gen_index2.py` | Génère les 5 pages d'accueil `index*.html` (une seule hauteur d'écran) |
| `gen_pages.py` | Génère les pages localisées : article IJBIC, ressources J-L192, carte J-L192, confidentialité (5 langues) |
| `gen_tail.py`, `privacy_part.py` | Fragments utilisés par `gen_pages.py` (fin de page, textes de confidentialité) |
| `articles_data.py` | Les 6 articles Medium (titres, résumés, icônes) dans les 5 langues |
| `patch_read_also.py` | Ajoute les cartes « À lire aussi » en bas des pages |
| `add_redirect.py` | Insère le script de redirection selon la langue du navigateur dans les pages anglaises |
| `fix_pages.py`, `patch_pages.py`, `patch_gen.py`, `patch_gen2.py`, `splice_css.py` | Correctifs ponctuels déjà appliqués (historique) |
| `new_resource_pages.py` | Crée l'enveloppe HTML (en-tête, menu, pied de page) des pages de ressources déclarées dans `content/site.json` qui n'existent pas encore ; leur contenu est ensuite généré par SmartDNA (V0.7.1) |
| `build_search_index.py` | Construit l'index de la recherche du site (`search/index_<langue>.json`, hors git) ; lancé par la GitHub Action `search-index.yml` à chaque push, qui publie ensuite le site sur GitHub Pages. |
| `gen_smartdna.py` | Génère `smartdna_<langue>.html` (5 langues) : présentation de SmartDNA et des avantages de l’inscription ; textes dans le script. |
| `check_links.py` | Vérifie que tous les liens internes pointent vers des fichiers existants |
| `seo_build.py` | Données structurées schema.org (JSON-LD) de chaque page et `sitemap.xml` (hors git), avec les dates de `pages.json` ; lancé par la GitHub Action (voir « Référencement ») |
| `seo_audit.py` | Contrôle SEO en lecture seule : titres, descriptions, adresses canoniques, hreflang, titres h1, images, plan du site |
| `home.css` | Brouillon CSS de l'accueil, intégré depuis dans `styles.css` |

Contrôle rapide après une modification :
```bash
python tools/check_links.py .
```

## Partage sur les réseaux sociaux (Facebook, X, LinkedIn…)

- `tools/og_tags.py` : écrit dans chaque page les balises Open Graph et Twitter (nom du site, titre, description, image de partage, mots-clés). À relancer après tout générateur qui crée ou modifie des pages :
  ```bash
  python tools/og_tags.py .
  ```
- `tools/share_pages.py` : images de partage par page. Pour chaque fond `img/share/<page>.png`, écrit `img/share/<page>_<en|fr|ar|cn|tur>.jpg` (1200×630, titre de la page dans la langue, modèle `tools/share_page.html`, textes `tools/share_titles.json`) avec Chrome ou Edge sans fenêtre ; puis relancer `og_tags.py`, qui prend l'image de la page si elle existe, sinon `img/share/couverture_<langue>.jpg`, sinon `img/share_<langue>.jpg` :

  python tools/share_pages.py .          (toutes les pages)
  python tools/share_pages.py . salar    (une seule page)

- `tools/share_card.html?lang=en|fr|ar|zh|tr` : modèle 1200×630 des images `img/share_<langue>.jpg` (logo, nom, mots-clés). Pour les regénérer, ouvrir le modèle dans Chrome à 1200×630 et faire une capture JPEG.
- Après une publication, rafraîchir l'aperçu Facebook avec le Sharing Debugger : https://developers.facebook.com/tools/debug/ (« Scrape Again »).

## Dates des pages

`tools/page_dates.py` écrit `pages.json` (hors git) : date de mise en ligne (premier commit de la page) et de dernière modification, affichées en haut de chaque page par `js/social.js`. Lancé par la GitHub Action à chaque déploiement ; en local :
```bash
python tools/page_dates.py .
```

`tools/gen_predict.py` écrit `predict_<langue>.html` (5 langues), la page de prédiction d’haplogroupe à partir des STR (V0.8.119 de SmartDNA) ; en-tête, menu et pied copiés de `stories_<langue>.html`. Depuis la V0.9.29 de SmartDNA, la page affiche dans un cadre la page de prédiction publique de SmartDNA (`js/predict-frame.js`, adresse lue dans `site-config.json`) : le calcul se fait sur le serveur, aucun modèle n’est publié sur le site :
```bash
python tools/gen_predict.py .
```

`tools/gen_surnames.py` écrit `surnames_<langue>.html` (5 langues), la page « Noms de famille de Msaken » (V0.9.5 de SmartDNA) ; recherche dans le navigateur (`js/surnames-page.js`, `surnames.css`) avec les fichiers publiés depuis SmartDNA → Administration → Noms de famille : `surnames/index.json`, `surnames/cards-NN.json`, `js/surnames-core.js` (ne pas les modifier à la main) :
```bash
python tools/gen_surnames.py .
```

V0.9.6 de SmartDNA : la publication ajoute aussi `js/surnames-card.js` (la fiche, commune à la recherche et aux pages par nom) et une page par nom et par langue `noms/<nom>_<langue>.html` avec `noms/sitemap.xml`, fabriquées à partir de `surnames_<langue>.html` (régénérer ces pages puis republier depuis SmartDNA pour mettre à jour les pages par nom) ; ne pas modifier `noms/` à la main.

`tools/gen_khorasan.py` écrit `msaken_khorasan_<langue>.html` (ar, fr, en, tur, cn, ru), l’article « Msaken et les Khorassaniens » : textes dans `tools/articles/msaken_khorasan/<langue>.html`, en-tête (description, mots-clés, hreflang, schema.org Article), liens vers les autres langues, sommaire, sources vérifiées et droits ajoutés par le script ; puis `og_tags.py` et `share_pages.py . msaken_khorasan` (fond `img/share/msaken_khorasan.png`) :
```bash
python tools/gen_khorasan.py .
```

## Référencement (SEO)

Contrôle complet du 02/01/2027 (86 pages) : toutes les pages ont leur titre, leur langue, leur image de partage et des liens hreflang réciproques. Corrigé ce jour-là :
- **données structurées** : 78 pages sur 86 n’en avaient pas. `tools/seo_build.py` les ajoute à chaque déploiement, dans la copie publiée seulement : `Article` (intro, search, salar, msaken_khorasan), `ScholarlyArticle` (article IJBIC), `CollectionPage` (j_l192, dna_tests, ftdna_projects, scientific_articles, my_articles, stories), `WebSite` (accueils), `WebPage` (les autres), avec l’auteur (Person `#kamel`), la langue, les dates de `pages.json`, l’image de partage et le fil d’Ariane (accueil › page). Une page qui a déjà son propre bloc JSON-LD (msaken_khorasan_*, salar_cn, index_cn) n’est pas touchée ;
- **plan du site** : `sitemap.xml` n’est plus écrit à la main (dates figées du 05/12 au 25/12/2026, et `gen_pages.py` l’écrasait avec 40 pages seulement) ; `seo_build.py` l’écrit à chaque déploiement avec toutes les pages et leur vraie date de modification ; il est sorti de git (`.gitignore`). Le plan des pages par nom (`noms/sitemap.xml`, publié par SmartDNA) reste à part, déclaré dans `robots.txt` ;
- **descriptions** : deuxième meta description générique (copiée de la page J-L192) retirée de intro ×5, search_en, search_tur ; descriptions de plus de 170 caractères (coupées par Google, souvent en milieu de phrase) réécrites pour intro, search, salar, predict, surnames, msaken_khorasan et smartdna_fr, aussi dans leur générateur (`gen_predict.py`, `gen_surnames.py`, `gen_khorasan.py`, `gen_smartdna.py`) ; balises de partage refaites par `og_tags.py` ;
- **titres** : « Endeless Quest » → « An Endless Quest », « Un quête » → « Une quête », caractère manquant du titre chinois de intro ; titres turcs de search et salar traduits (ils reprenaient l’anglais) ;
- **adresses canoniques** ajoutées à salar_fr et search ×5 ;
- **un seul h1 par page** : le second récit des pages salar passe en `<h2 class="article-title">` (même taille qu’un h1, règle dans `styles.css`) ;
- **dimensions des images** (`width` / `height`, pour que la page ne saute pas au chargement) : porte de l’accueil (373×431) et photo des Salars (945×630), avec `height: auto` dans `styles.css` ;
- `template.html` (modèle de page) n’est plus publié : supprimé de la copie déployée par l’Action.

Laissé tel quel, volontairement :
- titres de l’article IJBIC (titre exact de la publication scientifique), de `index.html` et de `predict_fr.html`, un peu au-delà de 70 caractères ;
- descriptions de `dna_tests` et `ftdna_projects` (fr, tur) : elles viennent de SmartDNA (`content/site.json`), à raccourcir dans SmartDNA → Administration → Site public ;
- pages `stories_<langue>.html` : la zone SmartDNA est vide (jamais publiée), donc sans titre h1 ni contenu ; le titre viendra avec la première publication depuis SmartDNA → Administration → Site public → Publier ;
- `img/Gazzah Tree.drawio.svg` (2,9 Mo) : aucune page ne l’utilise ; les fonds `img/share/*.png` ne sont jamais téléchargés par les visiteurs.

Commandes :
```bash
python tools/page_dates.py .        # dates des pages (pages.json, hors git)
python tools/seo_build.py .         # sitemap.xml ; avec --pages, écrit aussi le JSON-LD dans les pages (pour le regarder ; ne pas le committer : git checkout -- "*.html")
python tools/seo_audit.py .         # contrôle, code de sortie 1 s'il reste une remarque
```
Pour vérifier une page publiée : Google Rich Results Test (https://search.google.com/test/rich-results) et Search Console → Sitemaps (soumettre `https://kamelgazzah.github.io/dna/sitemap.xml`).
