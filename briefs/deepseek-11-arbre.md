# Brief 11 — DeepSeek S45 : extraire l'arbre seul du logo

[de S11] Julien veut l'arbre en fil conducteur. Périmètre : `public/e/img/arbre.svg` + `reports/deepseek-arbre.md`.
1. Lis `public/img/logo-dds.svg` (lecture seule). Extrais UNIQUEMENT les paths `data-k="ground"`, `"trunk"`, `"leaf"`, `"flower"` (PAS les lettres txt-*) dans `public/e/img/arbre.svg`, en conservant viewBox, attributs de forme/couleur et les data-cx/cy/x0 (utiles si on veut l'animer plus tard).
2. Optimise le fichier (petit, propre). Vérifie le rendu : ouvre-le dans Chrome headless via Playwright (tests/e/node_modules disponible) et capture-le sur fond noir et sur fond paper dans /tmp (regarde-les).
3. Vérifie aussi `public/e/favicon.svg` : cohérent avec cet arbre ? Note-le, ne change rien.
Réponds en 2 lignes quand le fichier est bon.
