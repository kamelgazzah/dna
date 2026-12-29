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
