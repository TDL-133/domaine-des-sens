# Brief 16 — Qwen : mêmes finitions pages intérieures + tests

[de S11] Périmètre : les 5 pages intérieures + `tests/` + `reports/qwen-finitions.md`. PAS `public/e/index.html` (Kimi fait les 4 mêmes points sur la landing).

1. **Venir : Eygalières géant ×0,3** par rapport à la taille actuelle (comme Kimi).
2. **Arbre du header décollé de l'angle** : marges haut/gauche ×1,5 sur les 5 pages.
3. **Header au scroll = liquid glass** (au lieu du fond opaque) : translucide + blur + filet fin, lisible sur clair et sombre (cultures = fond noir : adapter la teinte du verre).
4. **Typo du header : retirer le Black** (800 → 400/500), garder la taille +50 %.
5. **Tests** : contraste axe du header glass sur les pages claires ET cultures (sombre), tailles nav, Eygalières réduit, reduced-motion. Rejoue `node --test cart.test.cjs static.test.cjs` + intégration jusqu'au vert. Note pour Kimi ce qui casse hors périmètre.
`reports/qwen-finitions.md` : fait + résultats + captures. 2 lignes max.
