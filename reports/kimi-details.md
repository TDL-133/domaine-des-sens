# Brief 14 — six détails landing

Date : 03/12/2026 · branche `e-v2` · périmètre : `public/e/index.html` et ce rapport.

## Livré

1. **Intro photo + logo** : l’ouverture de la photo démarre dès le montage du logo, pendant la pousse feuille par feuille. Après `DDSLogo.play({ speed: 1.2 })`, le logo complet reste statique par-dessus la photo pendant **2,5 s**, puis disparaît dans un fondu de 600 ms. Le fond noir n’attend plus la fin de la pousse. Skip pendant la pause revérifié ; `?nointro` et reduced-motion inchangés.
2. **Voile noir ralenti** : ouverture `clip-path` passée de 700 ms à **1 050 ms** dans le parcours normal et le fallback. Durée GSAP mesurée : **1 026,7 ms**, cohérente avec les frames du navigateur.
3. **CTA déplacé** : hero sans aucun lien ; le cadre unique `.glass` de `#huile` contient « Découvrir l'huile » vers `/e/boutique/`, à la place du titre visible. Le H2 accessible est conservé en `sr-only`. Aucun autre cadre glass ajouté.
4. **Voiles allégés de moitié** : hero linéaire `.92 → .46` et `.12 → .06`, radial `.50 → .25` / `.10 → .05` ; domaine `.94/.62/.18 → .47/.31/.09` ; galerie `.42 → .21` ; assombrissement produit de 58 % à 29 %, soit `brightness(.42) → brightness(.71)`. Petits text-shadow conservés/ajustés au minimum pour la lisibilité.
5. **Départ en haut** : `history.scrollRestoration = 'manual'` et `scrollTo({top: 0, behavior: 'instant'})` au `load` uniquement sans hash. Reload depuis la galerie : **scrollY = 0**. Avec `?nointro#huile` : ancre conservée, **scrollY = 754**.
6. **Header renforcé et arbre interactif** : Domaine/Cultures/Boutique/Venir/Panier à **19,5 px** (13 × 1,5) et **font-weight 800**, y compris le menu mobile. Arbre au hover/focus : `scale(1.06)` en 350 ms, focus-visible `outline: solid` conservé ; transform neutralisé en reduced-motion.

## Vérifications

- `bash scripts/check-pages.sh` : **6/6 pages, 0 KO** (03/12/2026 19:55). JavaScript inline `node --check` et `git diff --check` : verts.
- Desktop : zéro lien dans le hero, un seul `.glass`, CTA huile et destination exacts, filtre produit `brightness(0.71)`, header 19,5 px/800, hover calculé `matrix(1.06, 0, 0, 1.06, 0, 0)`.
- Intro : photo ouverte pendant la pousse, logo opaque par-dessus la photo pendant la pause ; pause + disparition mesurée **3,106 s**, total **6,357 s**. Skip pendant la pause validé.
- Mobile émulé 320 px : document 320 px, Panier et menu 19,5 px/800, menu compris entre 32 et 288 px, un seul `.glass`, aucun débordement.
- Aucune erreur JavaScript/HTTP. Captures relues dans `/tmp/dds-e-v2-kimi/` : `details-hero-sans-cta.png`, `details-huile-cta.png`, `details-header.png`, `details-header-mobile.png`, `details-intro-photo-logo.png`.

Aucun autre fichier de page ni test modifié, aucun déploiement.
