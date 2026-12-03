# Arbre seul extrait du logo — 03/12/2026 18 h 34 (DeepSeek S45, brief 11)

Livrable : **`public/e/img/arbre.svg`** — l'arbre du logo, sans les lettres, prêt à servir de fil conducteur.
Source lue en lecture seule : `public/img/logo-dds.svg` (182 513 octets, 157 paths : 120 arbre + 37 `txt-*`).

## Ce qui est dans le fichier

| | Valeur |
|---|---|
| Paths arbre conservés | **120** = 1 `ground` (ligne de sol) + 1 `trunk` (tronc) + 86 `leaf` (feuilles) + 32 `flower` (fleurs) |
| Paths retirés | les 37 `txt-des` / `txt-name` / `txt-place` / `txt-sens` / `txt-since` (aucune lettre restante : `data-k="txt-` = 0) |
| Poids | 133 446 octets brut (**−27 %** vs 182 513), 38 072 octets gzip (ce qui compte sur le réseau) |
| Intégrité | `d` recopiés **à l'octet**, aucun ré-encodage, aucune décimale touchée (toutes les coordonnées sont déjà entières : 0 valeur fractionnaire sur 47 032 nombres) → **rendu strictement identique** au logo d'origine |
| Attributs conservés | `viewBox="0 0 620 675"`, `fill="currentColor"`, `transform` (120/120), `data-k`, et `data-cx`/`data-cy`/`data-x0` (120/120) pour une animation ultérieure |
| Ordre de dessin | ordre d'origine du logo, inchangé |

Seule modification de tête : `aria-label` passe de « Le Domaine des Sens, depuis 2020, Eygalières » à **« Arbre du Domaine des Sens »** (les mots n'y sont plus ; les garder aurait menti sur le contenu). `role="img"` conservé.
Si l'arbre est utilisé en pur décor à côté d'un texte, préférable : `aria-hidden="true"` et pas d'`alt` redondant — au choix de la lane qui l'intègre.

## Vérification du rendu (Chrome headless, Playwright `tests/e/node_modules`)

Captures regardées à l'œil, deux fonds :
- `/tmp/dds-arbre-noir.png` (fond noir, arbre crème `#f4f1e9`) — les 120 formes se dessinent, feuilles et fleurs nettes, ligne de sol pleine largeur, aucune lettre fantôme, aucun trou.
- `/tmp/dds-arbre-paper.png` (fond paper `#f4f1e9`, arbre encre `#1c1a17`) — idem, contraste fort, contours propres.

Mesures relevées dans le navigateur : **120 paths** effectivement rendus, bbox du dessin **x 19 · y 20 · 583,9 × 398,8** dans le viewBox 620 × 675.
À noter : la moitié basse du viewBox est vide (c'est la place qu'occupaient les lettres, ~256 unités). Le viewBox est gardé tel quel comme demandé ; si on veut un cadrage serré pour l'utiliser seul, `viewBox="3 4 616 431"` (bbox + 16 de marge) donne le même dessin sans le vide — **non appliqué**, à décider.

## `public/e/favicon.svg` — incohérent avec cet arbre (rien changé)

Le favicon actuel (461 octets) est **un arbre dessiné au trait** : `stroke="#55592b"`, `stroke-width="3.5"`, contour arrondi, houppier en arc unique + tronc + deux branches + sol. L'arbre du logo est **plein (rempli)**, houppier fait de 86 feuilles et 32 fleurs détachées, ligne de sol longue. Même sujet, **deux styles différents** : à 16 px le favicon se lit bien (c'est son avantage), mais posé à côté de l'arbre du logo il ne « colle » pas.
Proposition (à faire sur GO, pas maintenant) : régénérer le favicon depuis `arbre.svg` en le simplifiant (tronc + ligne de sol + 6-8 feuilles, `fill` plein), ou assumer le trait et l'utiliser comme version « petit format ». Aucun fichier touché.

## Reste à faire (hors périmètre de ce brief)

- Intégration dans l'accueil (place de « DDS », P2 du plan Sol) et dans le rythme de page : Kimi (brief `kimi-11-arbre-rythme.md`), cultures : Qwen (brief `qwen-11-arbre-cultures.md`).
- Animation éventuelle : les `data-cx`/`data-cy`/`data-x0` sont là pour ça ; rien n'est encore branché.
- `scripts/check-pages.sh` : ce fichier n'étant référencé par aucune page pour l'instant, il ne change pas le résultat du contrôle (0 KO au 03/12 17 h 28).
