# Brief 12 — Qwen : adapter les tests à la landing douceur

[de S11] Kimi modifie `public/e/index.html` (briefs/kimi-12-douceur.md, lis-le) : intro ralentie (~4,5 s), huile = évocation SANS configurateur sur la landing, nouvelle galerie photos, arbre en douceur par section. Périmètre : `tests/` + `reports/qwen-tests-douceur.md`. Ne touche à AUCUNE page.

1. Quand Kimi a livré (`reports/kimi-douceur.md` présent), adapte `tests/e/integration.cjs` et `static.test.cjs` : supprime les attentes du configurateur ACCUEIL (radios/quantité/#add sur index) ; vérifie à la place : évocation huile + CTA vers /e/boutique/, galerie présente avec images alt, séparateurs sans filets, intro skippable toujours fonctionnelle, défilement libre, reduced-motion, sans-JS. Le configurateur reste testé UNIQUEMENT s'il existe encore ailleurs (boutique = cartes +/−, déjà couvert).
2. Rejoue `node --test cart.test.cjs static.test.cjs` + intégration complète jusqu'au vert (9/9 ou nouveau total). Ne change pas le code du site : si un échec vient d'un vrai bug de la page, note-le dans ton rapport pour Kimi sans corriger toi-même.
3. `reports/qwen-tests-douceur.md` : résultats chiffrés + points laissés à Kimi. 2 lignes de réponse max.
