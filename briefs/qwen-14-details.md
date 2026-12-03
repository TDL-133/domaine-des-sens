# Brief 14 — Qwen : boutique/cultures/domaine plus lents + header + tests

[de S11] Périmètre : les 5 pages intérieures + `tests/` + `reports/qwen-details.md`. PAS `public/e/index.html` (Kimi y fait 6 détails : CTA déplacé dans le cadre huile, intro photo tôt + fondu noir ×1,5, assombrissement ÷2, scrollRestoration manual, header ×1,5 Black, hover arbre).

1. **Boutique** : à l'arrivée sur la page, entrée plus lente et animation légère sur TOUT le shop (voile/fondu d'entrée ~600-900 ms puis cartes qui apparaissent en stagger ~1,2 s). **Retirer la phrase « Commande par e-mail uniquement. Aucun paiement sur ce site. » de la grille** (Julien) — garder le bouton « Préparer un e-mail » et le toast « Brouillon d'e-mail ouvert — envoyez-le vous-même » pour l'honnêteté, rien d'autre à ajouter.
2. **Cultures** : ralentir fortement les révélations à CHAQUE arrivée sur chaque bloc (olive/vigne/amande) : gravures ~1,8-2 s + masque, textes décalés ; entrée de page douce comme la boutique. Reduced-motion = toujours rien.
3. **Domaine** : même traitement : entrée de page + révélations ~1,5 s stagger (c'était trop rapide), cohérent avec les autres pages.
4. **Header (5 pages)** : liens ×1,5 et `font-weight: 800` (cohérence avec Kimi ; vérifier 320 px) ; **hover/focus de l'arbre** identique à l'accueil (scale 1.06 doux).
5. **Tests** : adapte `tests/e/` (CTA accueil maintenant dans le cadre #huile vers /e/boutique/ ; phrase commande retirée de la grille mais bouton mailto présent ; entrées de pages lentes ; header Black). Rejoue `node --test cart.test.cjs static.test.cjs` + intégration jusqu'au vert. Note pour Kimi ce qui casse hors de ton périmètre sans le corriger.
`reports/qwen-details.md` : fait + résultats + captures. 2 lignes max.
