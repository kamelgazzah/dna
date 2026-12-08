# CLAUDE.md — dna (site statique Msaken DNA)

Site HTML/CSS/JS pur publié sur GitHub Pages : https://kamelgazzah.github.io/dna/

Le contexte complet du projet (mémoire, infrastructure, reprise sur un autre PC, roadmap) est dans le dépôt de l'application :
https://github.com/kamelgazzah/ydna → `CLAUDE.md` et `docs/claude/`.

Repères :
- 5 langues : suffixes `_fr`, `_ar` (RTL), `_cn`, `_tur` ; l'anglais est sans suffixe pour index, ijbic_paper_msaken, j_l192, jl192_map, privacy, et `_en` pour les autres.
- En-tête commun : `header.html` chargé par `js/scripts.js` (libellés d'interface dans ce fichier).
- Suivi des visites : `js/track.js` (API ydna + Google Sheets en transition), `tracking/`.
- Pages de ressources (J-L192, projets FTDNA, sociétés de tests, articles scientifiques, mes articles) : la zone `<!-- smartdna:content -->` est générée par SmartDNA depuis `content/site.json` — ne pas la modifier à la main ; menu « Ressources » dans `js/scripts.js` (`RESOURCES`).
- Recherche du site : `js/search.js` (MiniSearch dans `js/vendor/`), index `search/index_<langue>.json` reconstruit par la GitHub Action `search-index.yml` après chaque push (faire `git pull` avant de travailler) ; à la main : `python tools/build_search_index.py .`
- Générateurs Python : `tools/` (voir son README) ; contrôle des liens : `python tools/check_links.py .`
- Répondre en français ; nom « Kamel El Gazzah » ; commits avec `-c user.name="Kamel El Gazzah" -c user.email="kamelgazzah@gmail.com"` ; push uniquement sur demande.
- Ne jamais ouvrir ni committer les PDF personnels éventuellement présents à la racine.
