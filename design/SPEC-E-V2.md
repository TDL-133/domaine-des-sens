# SPEC E-v2 — version montrable multipage (02/12/2026, GO Julien)

> **Écart acté (GO Julien, 03/12/2026, plan Sol `reports/sol-plan-priorites.md`)** : l'accueil abandonne les 6 scènes forcées (« effet PowerPoint », repères perdus au tactile) pour un **défilement naturel en 4 sections** : ① Eygalières plein écran + « Huile d'olive du Domaine des Sens » + CTA « Découvrir l'huile » ; ② L'olive et son huile (configurateur conservé) ; ③ Le domaine, court (1 photo + acquisition 2020 + mise en bouteille nov. 2023 ; frise complète sur /e/domaine/) ; ④ Contact et accès. Ancres nommées au lieu des numéros 01/06 ; défilement natif libre dans les deux sens, aucune interception molette/tactile en mode normal ; intro logo ×2 (2,7 s) conservée, skippable. Commande par e-mail claire dès la grille boutique et dans le panier (« Commande par e-mail uniquement. Aucun paiement sur ce site. », bouton « Préparer un e-mail ») ; JAMAIS de page Commande factice. Boutique : +/− par carte, ajouts sans ouverture automatique (confirmation annoncée + compteur + « Voir le panier »), ordre 25→50→2 L partout, 50 cl présélectionné au configurateur de l'accueil ; un seul configurateur par surface (supprimé de la boutique, conservé à l'accueil). « Contact et accès » sur la page venir et en bas d'accueil ; « Venir » conservé au menu si la place manque. Routes inchangées.

Objectif : une version **montrable et pro** du site multipage, basée sur E. **Shop NON connecté** (démo). Aucun déploiement sans GO de Julien.

## Pages à produire (toutes sous `/e/`, le reste du site reste intact)

| URL | Fichier | Responsable |
|---|---|---|
| `/e/` | `public/e/index.html` (existant, adapté) | Kimi S46 |
| `/e/domaine/` | `public/e/domaine/index.html` | Kimi S46 |
| `/e/cultures/` | `public/e/cultures/index.html` | Kimi S46 |
| `/e/mentions-legales/` | `public/e/mentions-legales/index.html` | Kimi S46 |
| `/e/boutique/` | `public/e/boutique/index.html` | Qwen S44 |
| `/e/venir/` | `public/e/venir/index.html` | Qwen S44 |
| (commun) | `public/e/cart.js` | Qwen S44 |
| (commun) | `public/e/vendor/`, `public/e/fonts/`, `public/e/img/`, `public/e/favicon.svg` | DeepSeek S45 |

Pas de fiche produit séparée ni de CGV en v1 : le configurateur vit dans la boutique et l'accueil. Pas de page `/e/produit/`.

## Socle commun (obligatoire sur chaque page)

- **Contenu** : uniquement `inventory/content/`, `public/e/index.html` (textes déjà validés) et `design/DESIGN.md`. Rien d'inventé ; si une info manque → `<!-- TODO: ... -->` + mention dans ton rapport.
- **Style** : tokens de `design/tokens.css` copiés dans le `<style>` inline de chaque page (pas de CSS partagé, pas de build). Cormorant Garamond + Manrope via `@font-face` : `/e/fonts/cormorant-garamond-latin.woff2` et `/e/fonts/manrope-latin.woff2` (variables, `font-weight: 300 700` et `200 800`, `font-display: swap`). **Aucun Google Fonts, aucun CDN.**
- **JS** : `/e/vendor/gsap.min.js`, `/e/vendor/ScrollTrigger.min.js`, `/e/vendor/lenis.min.js` (+ `lenis.css` si utile) en `<script defer>`. Contenu lisible sans JS.
- **Images** : `/e/img/<nom>.webp` (conversion DeepSeek depuis `public/img/`). `alt` sur toutes ; `fetchpriority="high"` sur l'image du hero ; `loading="lazy"` ailleurs.
- **Head** : `<title>` + `<meta name="description">` + `<link rel="icon" href="/e/favicon.svg">` + `<meta name="robots" content="noindex, nofollow">` + `lang="fr"`. Un seul `<h1>`.
- **Nav** : en-tête type `.corners` avec marque (lien `/e/`), liens Domaine `/e/domaine/`, Cultures `/e/cultures/`, Boutique `/e/boutique/`, Venir `/e/venir/`, compteur panier. `aria-current="page"` sur le lien actif. Pied avec adresse, `contact@ledomainedessens.fr`, lien Mentions légales.
- **Accessibilité** : contrastes AA, `:focus-visible`, navigation clavier complète, `prefers-reduced-motion` respecté (pas d'animation infinie, scroll `auto`).
- **Mobile** : 320 px sans débordement ; contrôles jamais rognés.

## Accueil `/e/` (Kimi)

Garder les 6 scènes et le configurateur. Adaptations : nav multipage ci-dessus ; chaque titre de scène Domaine/Histoire/Cultures reçoit un lien discret « En savoir plus » vers sa page ; scène Venir → lien vers `/e/venir/` ; panier = tiroir existant branché sur `/e/cart.js`. Remplacer CDN Google Fonts/jsDelivr par les assets locaux, images jpg/png par les `.webp`. Ajouter le head complet ci-dessus. Mode `?nointro` conservé (tests). Ne pas casser les ids/classes utilisés par les tests (`.chapters`, `.scene`, `.fmt`, `#q`, `#qp`, `#qm`, `#add`, `#pr`, `#count`, `#total`, `#cart-drawer`, `#gift`, `#gift-message`, `#checkout`, `#toast`, `[data-open-cart]`, `#homeImg`).

## Boutique `/e/boutique/` (Qwen) — NON connectée

Grille éditoriale claire (Paper/Ink) des 3 produits : 50 cl 20 €, 25 cl 11 €, 2 L 69 € (prix du site actuel, à reconfirmer — ne pas changer). Configurateur repris de E (formats radio roving tabindex, quantité `#q` `aria-live`, ajout panier). Tiroir panier commun : quantités, option cadeau `#gift` + `#gift-message`, total. **Checkout = bouton `#checkout` qui affiche `#toast` : « La commande en ligne arrive bientôt. Pour commander : contact@ledomainedessens.fr » avec lien mailto. Aucun paiement, aucun backend.**

## Venir `/e/venir/` (Qwen)

Hero « Eygalières », adresse 433 chemin de Tourredon 13810 Eygalières, courriel, lien Google Maps (`rel="noopener"`), formulaire de contact **non connecté** : `action="mailto:contact@ledomainedessens.fr"` n'est PAS fiable → formulaire avec bouton qui ouvre le client mail (`mailto:` avec sujet/corps préremplis via JS) et note « ou écrivez-nous directement ». Pas d'horaires inventés (TODO si besoin).

## Mentions légales `/e/mentions-legales/` (Kimi)

Gabarit éditorial simple. Contenu connu : Le Domaine des Sens, 433 chemin de Tourredon 13810 Eygalières, contact@ledomainedessens.fr. Tout le reste (SIRET, hébergeur…) = `<!-- TODO: à fournir par le client -->`.

## `public/e/cart.js` (Qwen) — contrat

UMD : `module.exports` en CJS (tests Node), sinon `window.DDSCart`. Fonctions pures, sans DOM :
- `formatPrice(n)` → `'20 €'`, `'1 234 €'` (Intl fr-FR, 0 décimale + ' €') ; `TypeError` si NaN.
- `addItem(cart, item, q)` : item `{name, img, p}` ; `q` entier ≥1 sinon `RangeError` ; `p` ≥0 sinon `RangeError` ; `name` non vide sinon `TypeError`. Accumule `cart[name] = {name, img, p, q}`.
- `changeQuantity(cart, name, delta)` → nouvelle quantité ; supprime à 0 ; jamais < 0 ; 0 si absent.
- `totals(cart)` → `{count, total}`.

## Tests (Qwen, périmètre `tests/`)

`tests/e/` restauré depuis le stash : adapter au multipage — static.test.cjs doit vérifier chaque nouvelle page (head, nav, un h1, assets locaux) ; cart.test.cjs tel quel (contrat ci-dessus) ; integration.cjs : serveur statique sur 4173 (`python3 -m http.server 4173 -d public` ou `npx serve`), base `http://127.0.0.1:4173/e/?nointro`, parcours : 6 scènes accueil, boutique (ajout panier, cadeau, toast checkout non connecté), venir (formulaire mailto), domaine/cultures/mentions (h1, nav, aucun asset 404), axe partout, mobile 320 px, reduced-motion. Captures dans /tmp. Ne JAMAIS lancer de déploiement.

## Vérification

Chaque lane : `node --test` pour ce qui la concerne + grep preuves (pas de fonts.googleapis, pas de cdn.jsdelivr, alt partout). Revues croisées ensuite (Qwen relit Kimi, Kimi relit Qwen), verdict Sol S47, contrôle orchestrateur, puis GO Julien pour montrer.
