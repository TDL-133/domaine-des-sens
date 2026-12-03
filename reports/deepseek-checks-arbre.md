# Contrôles après intégration de l'arbre — 03/12/2026 18 h 41 (DeepSeek S45)

Périmètre demandé : rejouer `scripts/check-pages.sh` sur les 6 pages, vérifier que `/e/img/arbre.svg` est référencé partout, qu'aucune image ne part en 404. Lecture seule sur `public/` (aucune page modifiée par ces contrôles).

Base : `e-v2`, commit **6fa93c0** (« Brief 11 (Qwen): arbre fil conducteur 5 pages + cultures animees »), working tree propre.
Serveur de test : `python3 -m http.server 4199 -d public` (port 4199, distinct du 4173 habituel).

## Verdict

**Tout est vert : `check-pages.sh` 0 KO sur les 6 pages, arbre référencé sur les 6 pages (15 `<img>`), 27 URL chargées, 0 réponse non-200, 0 image cassée.**
Un point de rendu à arbitrer (l'arbre paraît petit dans son cadre, cf. §4) — ce n'est pas un défaut de référencement mais un effet du viewBox.

## 1. `bash scripts/check-pages.sh` — 0 KO

| Page | h1 | title/desc/lang | CDN | alt | webp | refs locales |
|---|---|---|---|---|---|---|
| `/e/` | 1 OK | OK | aucun | **12 img** OK | OK | 48 attrs OK |
| `/e/domaine/` | 1 OK | OK | aucun | **10 img** OK | OK | 35 attrs OK |
| `/e/cultures/` | 1 OK | OK | aucun | **6 img** OK | OK | 32 attrs OK |
| `/e/boutique/` | 1 OK | OK | aucun | **6 img** OK | OK | 32 attrs OK |
| `/e/venir/` | 1 OK | OK | aucun | **4 img** OK | OK | 31 attrs OK |
| `/e/mentions-legales/` | 1 OK | OK | aucun | **3 img** OK | OK | 26 attrs OK |

Bilan : **6/6 pages présentes, 0 contrôle KO**, code retour 0.
Nombre d'images par page en hausse par rapport au 17 h 28 (accueil 8 → 12, domaine 4 → 10, cultures 4 → 6, boutique 4 → 6, venir 2 → 4, mentions 1 → 3) : ce sont les arbres ajoutés, tous avec `alt=`.
INFO identique à avant : 1 ref `${esc(i.img)}` par page (image de ligne de panier, construite par JS, non vérifiable sur disque).

## 2. `/e/img/arbre.svg` référencé partout — oui, 6/6 pages

| Page | Nb de refs | Où |
|---|---|---|
| `/e/` | **5** | marque d'en-tête `.brand-mark` (35×38) + 3 séparateurs `.tree-divider` (26×28) + 1 dans le pied (29×32) |
| `/e/domaine/` | 2 | marque d'en-tête `.brand-tree` (35×38) + pied `.foot-tree` (37×40) |
| `/e/cultures/` | 2 | idem |
| `/e/boutique/` | 2 | idem |
| `/e/venir/` | 2 | idem |
| `/e/mentions-legales/` | 2 | idem |

Total **15 `<img src="/e/img/arbre.svg">`**, tous servis en 200, tous effectivement rendus (`naturalWidth` > 0 dans le navigateur). Les `alt=""` sont des cas décoratifs assumés : la marque d'en-tête est un lien avec `aria-label="Le Domaine des Sens"`, les séparateurs et l'arbre de pied portent `aria-hidden="true"` (ou `alt=""` sans rôle informatif) — pas de perte d'information.
Aucune page ne référence encore l'ancien `logo-dds.svg`, ni de `.jpg`/`.png`.

## 3. Aucun 404 — vérifié pour de vrai, pas seulement sur disque

Chargement réel des 6 pages dans Chrome headless (Playwright `tests/e/node_modules`), écoute de **toutes** les réponses et des `requestfailed`, avec défilement complet pour déclencher le `loading="lazy"` :

- `/e/?nointro` : 15 requêtes, 0 erreur · `/e/domaine/` : 13 · `/e/cultures/` : 10 · `/e/boutique/` : 10 · `/e/venir/` : 8 · `/e/mentions-legales/` : 7
- **27 URL distinctes, toutes en 200**, 0 `requestfailed`, 0 image cassée après défilement.
- `arbre.svg` servi en `image/svg+xml`, 133 446 octets. Les ratios demandés par les pages sont justes : 35×38, 26×28, 29×32, 37×40 ≈ 0,92 = 620/675.

## 4. Un point de rendu à arbitrer (pas un bug de 404)

Regardé à l'œil sur captures : `/tmp/dds-arbre-visu-header.png` (marque d'en-tête en contexte), `/tmp/dds-arbre-visu-brand.png`, `/tmp/dds-arbre-visu-divider.png` (le séparateur entre deux filets).

L'arbre est **petit et posé haut dans son cadre** : le viewBox garde la zone où étaient les lettres, donc le dessin n'occupe que **62 %** de la hauteur (ink 583,9 × 398,8 dans 620 × 675 ; **256 unités vides en bas**). Conséquence : dans une boîte de 35 × 38 l'arbre ne fait que ~22 px de haut et la ligne de sol tombe au milieu du cadre, pas en bas. Ça se voit surtout dans le séparateur (arbre à 26 px, ink ~17 px) et sous la marque d'en-tête.

Deux corrections possibles, **non appliquées** (décision orchestrateur / Kimi) :
1. cadrer l'arbre à sa matière : `viewBox="3 4 616 431"` dans `public/e/img/arbre.svg` (bbox + 16 de marge) — le dessin remplit alors son cadre, les tailles CSS actuelles deviennent correctes sans retoucher les pages. Une seule ligne à changer, aucune géométrie touchée.
2. garder le viewBox et remonter les tailles dans les 6 pages (accueil + 5 pages) : plus de travail, et il faudra re-vérifier les alignements.

Accessoirement : 133 Ko d'SVG (38 Ko gzip, ce que sert Cloudflare) téléchargés pour une marque de 35 px. Si la marque devient récurrente, une variante allégée (tronc + sol + 8 feuilles) serait plus honnête en poids — à faire sur GO, ça n'empêche pas de montrer.

## Reste hors périmètre

`tests/e/integration.cjs` complet (axe, 320 px, reduced-motion), revues croisées et verdict Sol, GO Julien. Aucun déploiement lancé.
