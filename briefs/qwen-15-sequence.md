# Brief 15 — Qwen : séquence boutique + Eygalières réduit + tests

[de S11] Périmètre : les 5 pages intérieures + `tests/` + `reports/qwen-sequence.md`. PAS `public/e/index.html` (Kimi : intro 3 temps, sections 100svh, Eygalières ×0,2, séquence au scroll).

1. **Boutique : séquence d'apparition explicite** (Julien : « tout apparaît d'un coup, c'est trop frontal ») : voile d'entrée → titre → cartes UNE PAR UNE (stagger ~400 ms, ~1,4 s chacune) → usages → pied. Jamais tout simultané. Reduced-motion = statique.
2. **Eygalières géant sur /e/venir/** : réduit à **20 %** de sa taille actuelle (comme Kimi sur la landing). Le sous-titre reste lisible.
3. **Tests** : intro 3 temps (pousse sur noir, voile ~1575 ms, logo fondu 2000 ms, skippable toujours OK), sections #huile/#domaine à 100svh, CTA « Découvrir l'huile » dans le cadre #huile, Eygalières réduit sur landing + venir, séquence boutique (cartes en stagger), axe AA, 320 px, reduced-motion. Rejoue `node --test cart.test.cjs static.test.cjs` + intégration jusqu'au vert. Note pour Kimi ce qui casse hors périmètre sans le corriger.
`reports/qwen-sequence.md` : fait + résultats + captures. 2 lignes max.
