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

Mesures relevées dans le navigateur : **120 paths** effectivement rendus, bbox du dessin **x 19,036 · y 20,025 · 583,928 × 398,850**.
À noter : la moitié basse du viewBox d'origine était vide (c'est la place qu'occupaient les lettres, ~256 unités). Cadrage corrigé le 03/12 à 18 h 46 (voir §5).

## `public/e/favicon.svg` — incohérent avec cet arbre (rien changé)

Le favicon actuel (461 octets) est **un arbre dessiné au trait** : `stroke="#55592b"`, `stroke-width="3.5"`, contour arrondi, houppier en arc unique + tronc + deux branches + sol. L'arbre du logo est **plein (rempli)**, houppier fait de 86 feuilles et 32 fleurs détachées, ligne de sol longue. Même sujet, **deux styles différents** : à 16 px le favicon se lit bien (c'est son avantage), mais posé à côté de l'arbre du logo il ne « colle » pas.
Proposition (à faire sur GO, pas maintenant) : régénérer le favicon depuis `arbre.svg` en le simplifiant (tronc + ligne de sol + 6-8 feuilles, `fill` plein), ou assumer le trait et l'utiliser comme version « petit format ». Aucun fichier touché.

## 5. Recadrage du viewBox — fait le 03/12/2026 18 h 46 (GO Julien)

**Changement unique : la ligne `viewBox` du fichier. Aucun path, aucun attribut, aucune page touchée.** (133 448 octets au lieu de 133 446 : les deux chiffres du nouveau viewBox.)

| | Avant | Après |
|---|---|---|
| viewBox | `0 0 620 675` | **`-11 0 644 440`** |
| Part du cadre occupée par le dessin | 94 % en largeur, **59 % en hauteur** | **91 % en largeur, 91 % en hauteur** |
| Vide en bas | 256 unités (38 % de la hauteur) | 0, place égale en haut et en bas |
| Marge autour du dessin | aucune à droite/gauche, énorme en bas | **L 5,14 % · R 5,14 % · T 5,02 % · B 5,30 %** |

La marge de ~5 % est calculée sur la bbox réelle des 120 paths conservés (5 % de la largeur à gauche/droite, 5 % de la hauteur en haut/en bas), arrondie vers l'extérieur : le dessin ne peut donc **pas** être tronqué.

**Contrôles faits :**
- bbox mesurée dans Chrome headless avant et après : identique au 1/1000 (`19,036 / 20,025 / 583,928 × 398,850`) → la géométrie n'a pas bougé, seul le cadre a été resserré.
- Test anti-troncature en page : pour les 8 rendus (2 états × 4 tailles), la bbox est **entièrement contenue** dans le viewBox → **0 tronqué**.
- Comparatif avant/après dans la **même boîte de 520 × 356**, à regarder :
  - `/tmp/dds-arbre-noir-avant-apres.png` (fond noir, arbre crème)
  - `/tmp/dds-arbre-paper-avant-apres.png` (fond paper, arbre encre)
  Avant : l'arbre flottait petit avec un grand vide sous la ligne de sol. Après : il remplit le cadre, marge égale partout, ligne de sol pleine largeur, aucune feuille ni fleur coupée.
- En contexte réel sur `/e/` : `/tmp/dds-arbre-header-desk.png`, `/tmp/dds-arbre-header-mob320.png`, `/tmp/dds-arbre-header-domaine-{desk,mob320}.png`. La marque d'en-tête passe de 35 × 38 à **56 × 38** (la hauteur est fixée en CSS, la largeur suit le nouveau ratio) : l'arbre est nettement plus lisible, `MENU` + `Panier 0` tiennent toujours en 320 px et **aucun débordement horizontal** (`scrollWidth` = largeur de fenêtre).
- `scripts/check-pages.sh` rejoué après le changement : **6/6 pages, 0 KO**. Chargement réel des 6 pages dans Chrome : **27 URL, 0 non-200**, arbre rendu partout.

Effet de bord à connaître : les pages qui imposent une hauteur fixe et une largeur `auto` (cas actuel de l'en-tête et du pied) gagnent en largeur ; celles qui gardent une boîte quasi carrée (séparateurs 26 × 28) laissent encore un peu de jeu haut/bas — c'est l'effet du `preserveAspectRatio` par défaut, pas un défaut du fichier. Si on veut le dessin au pixel dans ces séparateurs, il suffira de passer la boîte au ratio du fichier (644 / 440 ≈ 1,46) côté page — **rien modifié de mon côté**.

## Reste à faire (hors périmètre de ce brief)

- Intégration dans l'accueil (place de « DDS », P2 du plan Sol) et dans le rythme de page : Kimi (brief `kimi-11-arbre-rythme.md`), cultures : Qwen (brief `qwen-11-arbre-cultures.md`).
- Animation éventuelle : les `data-cx`/`data-cy`/`data-x0` sont là pour ça ; rien n'est encore branché.
- `scripts/check-pages.sh` : ce fichier n'étant référencé par aucune page pour l'instant, il ne change pas le résultat du contrôle (0 KO au 03/12 17 h 28).
