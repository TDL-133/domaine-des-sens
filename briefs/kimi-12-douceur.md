# Brief 12 — Kimi front : douceur landing (retour Julien, PAS de changement radical)

[de S11] Julien valide l'ensemble ; retouches d'ambiance UNIQUEMENT sur `public/e/index.html` (+ `reports/kimi-douceur.md`). Structure 4 sections conservée, flux naturel conservé, aucune autre page. Qwen adapte les tests : préviens des changements d'ids si tu en fais (évite).

1. **Intro plus lente** : `DDSLogo.play({ speed: 2 })` → `speed: 1.2` (durée totale visée ~4,5 s avec l'ouverture photo). Toujours skippable au geste, à chaque chargement, `?nointro` et reduced-motion inchangés.
2. **Arbre en douceur à chaque section** : à l'arrivée de chaque section dans la vue, le petit arbre (`/e/img/arbre.svg`) apparaît en douceur (léger scale 0.92→1 + opacité, ~1,2 s) en tête de section, synchronisé avec les révélations existantes. Les data-cx/cy du SVG permettent une pousse feuille par feuille si simple, mais un fondu/échelle doux suffit. Une seule fois par section, reduced-motion = rien.
3. **Séparateurs** : supprimer les filets à gauche et droite de l'arbre (garder l'arbre seul).
4. **Huile = évocation, PAS de shop** : retirer le configurateur de la section #huile (formats/quantité/bouton ajouter). À la place : belle image (trio.webp ou packshot existant), 2-3 phrases existantes (AOP bio, récolte, pressée au moulin) et CTA « Découvrir nos huiles » → `/e/boutique/`. Le panier reste accessible via le header. NE PAS toucher à `cart.js` ni aux autres pages.
5. **Plus de photos sur la landing** : ajoute une section galerie sobre « Le domaine en images » entre #domaine et #contact : 3-4 photos existantes de `public/e/img/` (ex. scions.webp, panneau.webp, vignes.webp, IMG_7651-scaled.webp — vérifie les noms réels), apparitions douces 800-900 ms stagger, alt fidèles. Pas de nouvelle page, pas de carrousel : grille simple en flux.
6. **Photos à éviter** : `olives-recolte.webp` (marge blanche), `olives-filets.webp` (filets de récolte, pas d'huile versée) sauf si recadré proprement par tes soins.
7. Vérifie : check-pages, captures hero + #huile + galerie (desktop + mobile 320), reduced-motion sans animation. Rapport `reports/kimi-douceur.md`, 2 lignes max.
