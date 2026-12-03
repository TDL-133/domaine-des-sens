# Brief 13 — six retouches landing

Date : 03/12/2026 · branche `e-v2` · périmètre : `public/e/index.html` et ce rapport. Aucune section ni aucun autre fichier de page modifié.

## Livré

1. **`#huile` épurée** : CTA « Découvrir nos huiles » et phrase AOP supprimés. Il reste la photo `trio.webp` et un cadre contenant uniquement « L'olive et son huile ». Aucun lien ni paragraphe dans la section.
2. **Un seul liquid glass** : `.glass` présent une seule fois dans le DOM, sur ce cadre `#huile`. Les classes `glass` du CTA hero et du bouton Itinéraire sont retirées ; ils deviennent de simples contours avec hover plein, sans blur ni verre.
3. **« Toute l'histoire »** : lien du domaine passé en italique (`font-style: italic`), valeur calculée vérifiée.
4. **Pause du logo d'intro** : après `DDSLogo.play({ speed: 1.2 })`, attente de **2 500 ms** avant l'ouverture photo de 700 ms. Timeout de secours porté à **9 000 ms**. `?nointro`, reduced-motion et skip au geste inchangés.
5. **Pousse feuille par feuille à la fin** : `#endTree` contient un logo statique de secours, remplacé à son arrivée dans la vue par `DDSLogo.mount`, puis `hideAll()` et `play({ speed: 1.2 })`. Déclenchement ScrollTrigger `once: true`, sans ancien fondu/échelle. Reduced-motion et sans JS conservent le logo statique, sans animation.
6. **Header agrandi** : arbre **76 px** dans un header **88 px** sur desktop ; **56 px** dans un header **72 px** sur mobile. Zones de liens respectivement 80 × 88 et 60 × 72 px, donc ≥44 px. Scroll-padding, menu mobile et détection du pied clair adaptés aux nouvelles hauteurs.

## Mesures et vérifications

- `bash scripts/check-pages.sh` : **6/6 pages, 0 KO** (03/12/2026 19:27). JavaScript inline `node --check` et `git diff --check` : verts.
- Playwright desktop : header 88 px, arbre 76 px ; exactement **1** élément `.glass`, texte « L'olive et son huile » ; **0 lien et 0 paragraphe** dans `#huile` ; lien histoire en italique.
- Intro instrumentée : pause configurée 2,5 s ; durée mesurée de la fin de pousse à la fin d'ouverture **3,214 s** (pause + ouverture), durée totale **6,432 s**. Le logo reste plein écran pendant la pause. Skip pendant cette pause vérifié, sans réouverture différée.
- Arbre final : SVG DDSLogo monté à l'arrivée, **86 feuilles avec animations actives** pendant la pousse ; tous les chemins sont visibles à la fin. Reduced-motion : image statique, zéro animation ; sans JS : secours statique visible.
- Mobile émulé 320 px : header 72 px, arbre 56 px, largeur document 320 px, un seul `.glass`.
- Aucune erreur JavaScript/HTTP dans le parcours. Captures relues dans `/tmp/dds-e-v2-kimi/` : `retouches-huile.png`, `retouches-header.png`, `retouches-header-mobile.png`, `retouches-intro-pause.png`, `retouches-end-growing.png`, `retouches-end-final.png`.

Aucun test ni autre page modifié, aucun déploiement.
