# Suivi des visites (Google Sheets)

Chaque page vue du site ajoute une ligne dans une Google Sheet :

| Date | Heure | IP | Page | Titre | Langue | Provenance |
|---|---|---|---|---|---|---|
| 2026-12-05 | 14:32:10 | 196.203.45.17 | search_fr.html | À la recherche de mes origines… | fr | https://www.facebook.com/ |

- La date et l'heure sont calculées par Google, à l'heure de Tunis.
- L'IP est obtenue par le navigateur du visiteur auprès de `api.ipify.org`.
- Fichiers : [`js/track.js`](../js/track.js) (côté site) et [`apps-script.gs`](apps-script.gs) (côté Google).

## Mise en place (environ 5 minutes, une seule fois)

1. **Créer la feuille** : sur https://sheets.google.com, créez une feuille vide, par exemple « Visites site DNA ».
2. **Ajouter le script** : menu **Extensions > Apps Script**. Effacez le contenu de `Code.gs`, collez tout le contenu de [`apps-script.gs`](apps-script.gs), puis enregistrez (icône disquette).
3. **Déployer** : bouton **Déployer > Nouveau déploiement**.
   - Type (icône engrenage) : **Application Web**.
   - Exécuter en tant que : **Moi**.
   - Qui a accès : **Tout le monde** (nécessaire pour que les visiteurs puissent envoyer leur visite).
   - Cliquez sur **Déployer**, puis autorisez l'accès à votre compte Google. Si un écran « Google n'a pas validé cette application » s'affiche : **Paramètres avancés > Accéder à…**. C'est votre propre script, rien d'autre.
4. **Copier l'URL** de l'application Web (elle se termine par `/exec`).
5. **La coller dans le site** : dans [`js/track.js`](../js/track.js), ligne `var ENDPOINT = "";`, mettez l'URL entre les guillemets. Ensuite, commit et push.
6. **Purge automatique après 12 mois** (conservation annoncée dans la page Confidentialité) : dans Apps Script, menu **Déclencheurs** (icône réveil) > **Ajouter un déclencheur** > fonction `purgeOld`, source **Déclencheur temporel**, **Minuteur mensuel**.

## Ne pas compter vos propres visites

Ouvrez une fois n'importe quelle page avec `?notrack` à la fin de l'adresse, par exemple
`https://kamelgazzah.github.io/dna/index_fr.html?notrack`.
Votre navigateur n'est plus compté. À refaire sur chaque navigateur et appareil. Pour annuler : `?track`.

Depuis SmartDNA V0.7.5 : **Statistiques de visites → Mes adresses et cet appareil** exclut aussi vos adresses IP
(maison, travail…) ; l'API répond alors **202** et `js/track.js` n'envoie rien non plus à la feuille Google ni à ipify.
Le bouton **Ne pas compter cet appareil** y ouvre une page du site avec `?notrack`.

## Bon à savoir

- **Tant que `ENDPOINT` est vide, rien n'est envoyé.** Les aperçus en local (`file://`) ne sont jamais comptés non plus.
- **Le script n'accepte que des noms de pages du site** (`xxx.html`) et neutralise les valeurs qui ressembleraient à des formules. Comme l'URL est publique, quelqu'un pourrait quand même y envoyer de fausses visites : surveillez la feuille.
- **Si vous modifiez le script**, refaites **Déployer > Gérer les déploiements > Modifier > Nouvelle version**. L'URL reste la même.
- **Les adresses IP sont des données personnelles (RGPD).** La page Confidentialité du site (`privacy*.html`) informe les visiteurs. Ne partagez pas la feuille, et répondez aux demandes d'accès ou de suppression envoyées à votre adresse e-mail.
