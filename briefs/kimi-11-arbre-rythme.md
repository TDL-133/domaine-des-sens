# Brief 11 — Kimi front : arbre fil conducteur + ralentir la lecture (accueil)

[de S11] Retour Julien : l'arbre doit être beaucoup plus présent ; la landing montre « trop de choses trop vite ». Périmètre : `public/e/index.html` + `reports/kimi-arbre.md`. Pas de changement de contenu ni de structure des 4 sections. Qwen fait les autres pages.

1. **Logo header** : remplace le texte « Le Domaine des Sens » en haut à gauche par **l'arbre seul** (`/e/img/arbre.svg`, DeepSeek le génère en parallèle — utilise ce chemin) + nom accessible (aria-label « Le Domaine des Sens — accueil »). Hauteur ~36-40 px, lien vers /e/. Garde le texte du nom visible à côté si plus lisible, mais l'arbre doit être le signe principal.
2. **Fil conducteur** : petit arbre discret en séparation de sections (centré, ~28 px, filet de part et d'autre) et dans le pied. Sobre, jamais répété en grand.
3. **Ralentir les apparitions** : les révélations 300 ms actuelles sont trop rapides → passe à 700-900 ms avec léger décalage entre éléments (stagger 80-120 ms), déclenchement un peu plus tardif au scroll (le contenu ne doit pas être déjà tout là à l'arrivée dans la vue). Une seule apparition par élément, pas de rejouer en remontant.
4. Reduced-motion : aucune animation (inchangé). Sans JS : contenu visible. Tests de Qwen : ne casse pas les ids/classes de structure ; vérifie `bash scripts/check-pages.sh` + captures hero et #huile après.
Rapport `reports/kimi-arbre.md`, 2 lignes de réponse max.
