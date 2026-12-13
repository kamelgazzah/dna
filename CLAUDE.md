# CLAUDE.md — dna (site statique Msaken DNA)

Site HTML/CSS/JS pur publié sur GitHub Pages : https://kamelgazzah.github.io/dna/

Le contexte complet du projet (mémoire, infrastructure, reprise sur un autre PC, roadmap) est dans le dépôt de l'application :
https://github.com/kamelgazzah/ydna → `CLAUDE.md` et `docs/claude/`.

Repères :
- 5 langues : suffixes `_fr`, `_ar` (RTL), `_cn`, `_tur` ; l'anglais est sans suffixe pour index, ijbic_paper_msaken, j_l192, jl192_map, privacy, et `_en` pour les autres.
- En-tête commun : `header.html` chargé par `js/scripts.js` (libellés d'interface dans ce fichier).
- Suivi des visites : `js/track.js` (API ydna + Google Sheets en transition), `tracking/`.
- Pages de ressources (J-L192, projets FTDNA, sociétés de tests, articles scientifiques, mes articles) : la zone `<!-- smartdna:content -->` est générée par SmartDNA depuis `content/site.json` — ne pas la modifier à la main ; menu « Ressources » dans `js/scripts.js` (`RESOURCES`).
- Recherche du site : `js/search.js` (MiniSearch dans `js/vendor/`), index `search/index_<langue>.json` **hors git** (`.gitignore`) : construit et publié par la GitHub Action `search-index.yml`, qui déploie aussi le site sur GitHub Pages (Settings > Pages > Source = « GitHub Actions ») ; plus aucun commit automatique. En local : `python tools/build_search_index.py .` ; `git pull` reste utile après une publication depuis SmartDNA (pull.rebase activé).
- Générateurs Python : `tools/` (voir son README) ; contrôle des liens : `python tools/check_links.py .`
- Répondre en français ; nom « Kamel El Gazzah » ; commits avec `-c user.name="Kamel El Gazzah" -c user.email="kamelgazzah@gmail.com"` ; push uniquement sur demande.
- Ne jamais ouvrir ni committer les PDF personnels éventuellement présents à la racine.
- V0.8.18 : `site-config.json` (adresse de l’API, publiée depuis SmartDNA → Administration → Site public → Connexion ; lue par `js/scripts.js` et `js/track.js`) ; `version.json` (hors git, écrit par l’Action) et nombre de vues sous le nom du site ; page « SmartDNA » (`smartdna_<langue>.html`, générée par `python tools/gen_smartdna.py .`) et bouton 🧬 SmartDNA dans l’en-tête ; lien about.me dans l’en-tête et le pied de page.
- V0.8.19 : `js/social.js` (chargé par `scripts.js`) : partage, réactions et commentaires en bas de chaque page + bouton de partage sur les cartes ; données dans l’API SmartDNA (`/api/social`), réglages et gestion dans Administration → Site public → Commentaires et réactions ; section ajoutée aux pages Confidentialité.
- V0.8.19b : barre de partage + « Commenter » en haut des articles ; page d'accueil : seulement une rangée de partage sous les boutons du héros (pas de bloc en bas, largeur inchangée) ; balises Open Graph/Twitter par `tools/og_tags.py` et images `img/share_<langue>.jpg` (modèle `tools/share_card.html`).
- V0.8.20 : questions des visiteurs (`js/social.js`) : barre « Partager · Commenter · ❓ Une question ? » en haut de chaque page, accueil compris (dans le héros ; commentaires sous le héros, premier écran inchangé) ; formulaire Commentaire | Question, réponse officielle publiée depuis SmartDNA ; message « indisponible » + « Réessayer » si l’API ne répond pas ; liste paginée (10 par page, plus récents d’abord) ; barre ajoutée aussi aux pages sans titre h1 (pages futures comprises). En local (localhost / 127.0.0.1), le site utilise automatiquement SmartDNA local `http://localhost:3001` (clé facultative `localApi` de `site-config.json`) : ne pas modifier `site-config.json`.
- V0.8.20b : barre du haut sur deux lignes : réactions de la page (même état que celles du bas) et dates « Publié le … · mis à jour le … » lues dans `pages.json` (hors git, écrit par l’Action ; en local `python tools/page_dates.py .`) ; nombre de commentaires sur « Commenter » (rien si aucun).
