# Brief 11 — Qwen : arbre partout + cultures animées (pages intérieures)

[de S11] Même retour Julien : arbre fil conducteur + plus d'apparitions soignées, surtout les cultures en fond noir. Périmètre : les 5 pages intérieures + `tests/` si nécessaire + `reports/qwen-arbre.md`. PAS `public/e/index.html` (Kimi).

1. **Header** : même logo arbre seul (`/e/img/arbre.svg`) à gauche sur les 5 pages (Kimi fait l'accueil en parallèle ; aligne-toi sur la même hauteur ~36-40 px + aria-label). Pied : petit arbre discret comme sur les autres pages (cohérence).
2. **Cultures** : apparitions soignées des 3 gravures et de leurs textes — fondu lent 900 ms + révélation par masque (clip-path) qui donne l'impression que la gravure se dévoile/se dessine au scroll, léger décalage entre gravure et texte. Pas d'animation infinie, reduced-motion = tout visible sans animation.
3. **Autres pages** : harmonise les révélations sur 700-900 ms stagger léger (comme Kimi sur l'accueil), une seule apparition par élément.
4. Rejoue `node --test cart.test.cjs static.test.cjs` + intégration ; captures cultures desktop + mobile dans /tmp. Rapport `reports/qwen-arbre.md`, 2 lignes max.
