# Brief 11 — arbre fil conducteur et rythme de lecture

Date : 03/12/2026 · branche `e-v2` · périmètre : `public/e/index.html` et ce rapport.

## Livré

- **Header** : l’arbre seul `/e/img/arbre.svg` remplace le libellé texte ; lien `/e/` conservé, `aria-current="page"` conservé et nom accessible exact « Le Domaine des Sens — accueil ». Signe mesuré à **38 px** dans une zone de lien de 44 px. Rendu clair sur fond sombre, noir sur fond clair.
- **Fil conducteur** : trois séparateurs décoratifs entre les quatre sections, chacun avec filet de part et d’autre et arbre centré de **28 px**. Un arbre discret de **32 px** est ajouté dans le pied. Les séparateurs sont `aria-hidden` et les images décoratives ont un `alt` vide.
- **Rythme** : révélations passées de 300 ms à **800 ms**, avec **stagger 100 ms** et déclenchement à `top 78%` au lieu de `top 92%`. Les éléments sont initialisés à `opacity: 0; y: 28px` par GSAP avant leur entrée, puis révélés une seule fois (`once: true`) ; aucun replay en remontant.
- **Reduced-motion et sans JS** : aucune initialisation GSAP en mouvement réduit ; les contenus restent à opacité 1, sans transform. Sans JS, aucun état masqué n’est appliqué.
- Aucun changement de contenu ni des ids/classes des quatre sections : `accueil`, `huile`, `domaine`, `contact`.

## Vérifications

- `bash scripts/check-pages.sh` : **6/6 pages, 0 KO** (03/12/2026 18:35), 12 images de l’accueil avec `alt`, référence `/e/img/arbre.svg` résolue.
- `node --check` du JavaScript inline : vert. `git diff --check` : vert.
- Playwright Chrome : asset chargé (`naturalWidth > 0`), header 38 px, trois arbres de séparation 28 px, pied 32 px, quatre sections dans l’ordre attendu.
- Avant le scroll, `#stage` est à opacité 0 ; après CTA vers `#huile` et fin de révélation, opacité 1. Reduced-motion : opacité 1 et aucun style inline d’animation. Sans JS : opacité 1. Mobile 320 px : aucun débordement horizontal. Aucune erreur JS/HTTP.
- Captures relues : `/tmp/dds-e-v2-kimi/hero-arbre.png` et `/tmp/dds-e-v2-kimi/huile-arbre.png`.

Aucun test de Qwen modifié, aucun déploiement.
