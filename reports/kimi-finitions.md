# Brief 16 — quatre finitions landing

Date : 03/12/2026 · branche `e-v2` · périmètre : `public/e/index.html` et ce rapport. Aucun autre changement.

## Livré

1. **Eygalières discret** : taille multipliée par **0,3** — desktop `clamp(3.36px, .9vw, 17.28px)`, mobile `clamp(3.36px, .9vw, 7.68px)`. À 1440 px : **12,96 px**, exactement 30 % des 43,2 px précédents (6 % de l’ancien géant).
2. **Arbre décollé de l’angle** : sans changer la hauteur du header, `margin-left` +16 px et `padding-top` +6 px sur desktop. Zone logo mesurée à **left 48 px** au lieu de 32, arbre à **top 9 px** au lieu de 6 (×1,5). Mobile : +8 px/+8 px, zone à **24 px**, arbre à **12 px** au lieu de 16/8.
3. **Header liquid glass au scroll** : remplacement du noir opaque par `rgba(12,11,9,.45)`, `backdrop-filter: blur(16px) saturate(140%)`, filet inférieur `rgba(239,233,221,.16)` et léger text-shadow. Variante clair conservée en translucide `rgba(244,239,230,.82)` avec texte encre. Hero au chargement toujours transparent.
4. **Typo adoucie** : taille **19,5 px** conservée ; nav et Panier passent de 800 à **500**, compteur à **600**. Même graisse 500 dans le menu mobile. Aucun débordement à 320 px.

## Vérifications

- `bash scripts/check-pages.sh` : **6/6 pages, 0 KO** (03/12/2026 20:28). JavaScript inline `node --check` et `git diff --check` : verts.
- Playwright desktop : header initial `rgba(0,0,0,0)` ; au scroll `rgba(12,11,9,.45)`, blur 16 px, bord 1 px, texte `rgb(239,233,221)`. Valeurs calculées nav/Panier 500, compteur 600, taille 19,5 px.
- Mesures logo desktop 48/9 px et mobile 24/12 px. Eygalières ratio mesuré **0,3** ; mobile 3,36 px. Largeur document mobile exactement 320 px. Aucune erreur JavaScript.
- Captures relues dans `/tmp/dds-e-v2-kimi/` : `finitions-header-arbre.png`, `finitions-header-glass-huile.png` (fond sombre), `finitions-header-glass-galerie.png` (photo claire), `finitions-eygalieres.png`, `finitions-header-mobile.png`.

Aucun test ni autre page modifié. **Aucun déploiement.**
