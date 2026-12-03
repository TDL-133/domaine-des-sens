# Contrôles mécaniques post-P0/P1 — 03/12/2026 17 h 28

Lane : S45 (DeepSeek flash), contrôles scriptés, lecture seule.
Base contrôlée : branche `e-v2`, commit **4b2da47** (« P0/P1 pages interieures + tests (Qwen, brief 10) »), working tree propre.
Aucun fichier de `public/` modifié par ces contrôles.

## Verdict

**Tout passe : 0 KO, 66/66 tests, prix conformes, ordre croissant, liens et assets complets.**

| Contrôle | Commande | Résultat |
|---|---|---|
| Pages, head, nav, refs, alt, CDN | `bash scripts/check-pages.sh` | **6/6 pages présentes, 0 KO** (code retour 0) |
| Tests unitaires + statiques | `cd tests/e && node --test cart.test.cjs static.test.cjs` | **66 pass / 0 fail** |
| Prix + ordre | grep sur `public/e/index.html` et `public/e/boutique/index.html` | conformes (voir ci-dessous) |
| Liens internes `/e/…` | crawl de tous les `href="/e/…"` des 6 pages | **0 cible manquante** |
| Assets images | tous les `/e/img/…` référencés vs disque | **0 fichier manquant** (21 webp présents) |

## 1. `scripts/check-pages.sh` — détail

9 contrôles par page, tous **OK** sur les 6 pages (`/e/`, `/e/domaine/`, `/e/cultures/`, `/e/boutique/`, `/e/venir/`, `/e/mentions-legales/`) :

- un seul `<h1>` (1 à chaque fois) ; `<title>` et `meta name="description"` non vides ; `lang="fr"` sur `<html>` ;
- aucun CDN externe (`fonts.googleapis`, `fonts.gstatic`, `cdn.jsdelivr` : absents) — polices et GSAP/ScrollTrigger/Lenis servis en local ;
- `alt=` sur **chaque** `<img>` (8 accueil, 4 domaine, 4 cultures, 4 boutique, 2 venir, 1 mentions) ;
- aucun `src`/`srcset` en `.jpg/.png` (webp partout) ;
- refs locales existantes : 33 (accueil), 30 (domaine), 30 (cultures), 30 (boutique), 29 (venir), 24 (mentions) attributs `src`/`href` + `url()` CSS, **0 introuvable** ;
- les 5 cibles de nav (`/e/domaine/`, `/e/cultures/`, `/e/boutique/`, `/e/venir/`, `/e/mentions-legales/`) ont leur page.

INFO (pas un KO) : 1 ref construite par JS par page, `${esc(i.img)}` — image de ligne de panier, non vérifiable sur disque par le script ; l'asset réel est vérifié séparément (cf. §3).

## 2. Prix et ordre

| Format | Prix attendu | Accueil (`/e/`) | Boutique (`/e/boutique/`) |
|---|---|---|---|
| 25 cl | 11 € | `data-price="11"`, `<span>11 €</span>`, `data-i="1"` | `.price` 11 €, `data-price="11"` |
| 50 cl | 20 € | `data-price="20"`, `<span>20 €</span>`, **`aria-checked="true"` (présélectionné)** | `.price` 20 €, `data-price="20"` |
| 2 L | 69 € | `data-price="69"`, `<span>69 €</span>`, `data-i="2"` | `.price` 69 €, `data-price="69"` |

- **Ordre croissant 25 → 50 → 2 L respecté dans le DOM des deux pages** (ordre des boutons `role="radio"` de l'accueil = ordre du roving tabindex ; ordre des 3 `.card` de la boutique = 25, 50, 2 L).
- **50 cl présélectionné** à l'accueil : bouton `tabindex="0"` + `aria-checked="true"`, image `data-f="0"` en `class="on"` (bouteille 50 cl), prix du bouton d'ajout `#pr` = « 20 € », cohérent avec `#add`.
- Source unique des prix : attributs `data-price` / `data-p` lus par le JS et `cart.js` — aucun prix en dur dans un tableau JS séparé, donc **aucun risque de désynchronisation** entre affichage et panier.
- Seules autres occurrences de « 0 € » : totaux de panier vides (`#total`, initialisation JS). Aucun produit à 0 €.
- Rappel (SPEC + REPRISE) : ces prix sont ceux du site actuel, **à reconfirmer par le client** — contrôle de cohérence, pas validation commerciale.

## 3. Assets et liens

- Images : les 21 `.webp` de `public/e/img/` sont présents ; **toutes** les refs `/e/img/…` des 6 pages résolvent sur disque (y compris `bouteille-petite/grande`, `bidon-grand`).
- Polices (`/e/fonts/cormorant-garamond-latin.woff2`, `manrope-latin.woff2`), `favicon.svg`, `vendor/*.min.js`, `cart.js` : présents.
- Liens internes : toutes les pages du menu, `/e/`, et les ancres de section résolvent ; seuls liens externes = Google Maps (`rel="noopener"` dans la page venir) et `mailto:contact@ledomainedessens.fr`. Aucun lien mort.
- Boutique non connectée : aucun appel réseau de paiement détecté ; la commande passe par `mailto:`.

## Non couvert par ces contrôles (à faire ailleurs)

- Rendu visuel réel, axe, 320 px, reduced-motion, parcours navigateur : `tests/e/integration.cjs` (Chrome requis) — non lancé ici.
- Revues croisées Kimi/Qwen, verdict Sol S47, GO Julien. Aucun déploiement lancé.
