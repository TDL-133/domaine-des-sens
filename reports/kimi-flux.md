# Brief 10 — accueil en défilement naturel

Date : 03/12/2026 · branche `e-v2` · périmètre : `public/e/index.html` et ce rapport uniquement.

## Livré

- Accueil réduit à **4 sections en flux naturel**, dans cet ordre : `#accueil`, `#huile`, `#domaine`, `#contact`. Les quatre sections ont une position calculée `relative` ; le `body` reste en `overflow: visible` hors tiroir panier.
- Hero Eygalières plein écran avec le H1 « Huile d'olive du Domaine des Sens », le sous-titre terroir et le CTA « Découvrir l'huile ». Intro logo conservée à `speed: 2`, skippable, rejouée à chaque chargement ; `?nointro` la saute.
- Suppression de toute la mécanique de changement de scène : accumulateur et verrous de molette, swipe tactile et raccourcis clavier de navigation. Le seul listener `wheel` restant est passif et termine l'intro sans empêcher le défilement ; il ne change aucune section.
- Repère d'accueil par **liens textuels** Eygalières / L'huile / Le domaine / Contact, avec `aria-current="location"` mis à jour au défilement. Aucun numéro de scène ni rail à points.
- En-tête transparent sur le hero, hauteur 64 px, fond opaque après 100 px. Menu des pages inchangé.
- Huile : packshots existants et configurateur conservé (ids, radios, quantité, panier), ordre **25 cl → 50 cl → 2 L**, **50 cl présélectionné**, prix initial 20 €, lien « Voir les formats » vers `/e/boutique/`.
- Domaine : une photo de la bergerie, texte bref existant, acquisition **2020**, première huile en bouteille **novembre 2023**, liens « Toute l'histoire » et « Découvrir les cultures ». Frise 2017–2024 et contenus olive/vigne/amande supprimés de l'accueil.
- Contact et accès : adresse, courriel, itinéraire repris ; pied commun des autres pages repris avec plan du site et mentions légales.
- Révélations douces de 300 ms via GSAP/ScrollTrigger. Contenu visible sans JS ; mouvement réduit sans intro ni animation et avec défilement `auto`.

## Vérifications

### Statique

- `bash scripts/check-pages.sh` : **6/6 pages, 0 KO** (03/12/2026 17:13).
- Nouveau passage ciblé `bash scripts/check-pages.sh index.html` : **0 KO** (17:19).
- JavaScript inline : `node --check` vert.
- `git diff --check -- public/e/index.html` : vert.
- Recherche de mécanique supprimée : aucun `wheelAccum`, `touchmove`, `goScene`, `showStep`, `data-go` ou `data-next`. Les `preventDefault` restants concernent uniquement les radios du configurateur et le piège de focus du panier.

### Contrôle Playwright manuel scripté

Script temporaire hors dépôt : `/tmp/dds-kimi-check.cjs` ; Chrome headless via `playwright-core`, serveur local `http://127.0.0.1:4173/e/`. Captures : `/tmp/dds-e-v2-kimi/desktop.png`, `desktop-full.png`, `mobile-320.png`, relues visuellement.

- Desktop 1440 × 900 : six wheel descendants successifs → `scrollY = 1800` ; huit wheel ascendants → `scrollY = 0`. Aucune section verrouillée.
- Clavier natif : `End` → `scrollY = 2665` (maximum de la page), `Home` → `scrollY = 0`.
- CTA « Découvrir l'huile » : hash `#huile`, section à 64 px sous l'en-tête, repère courant `#huile`.
- En-tête : transparent à l'ouverture, `rgb(12, 11, 9)` après défilement ; hauteur mesurée 64 px.
- Configurateur : formats 25 cl / 50 cl / 2 L, 50 cl sélectionné ; changements de prix 11 € / 69 € / 20 € et ajout d'un 50 cl vérifiés (compteur 1, total 20 €).
- Mobile émulé 320 × 800 avec tactile : `innerWidth = scrollWidth = bodyWidth = 320`, aucun débordement horizontal ; swipe natif → `scrollY = 385` ; ancre Contact fonctionnelle.
- Mouvement réduit : intro sautée, logo d'intro masqué, H1 visible, `scroll-behavior: auto`, `body` visible.
- Sans JS : H1 et quatre sections visibles, opacité du contenu 1, hauteur défilante 3414 px, `body` visible.
- Intro normale : fin automatique vérifiée ; au rechargement, bouton « Passer » vérifié ; source `L.play({ speed: 2 })` vérifiée.
- Aucune erreur JavaScript ni réponse HTTP ≥ 400 pendant le parcours desktop.

## Limites et notes

- Mobile testé par émulation Chrome à 320 px, pas sur un téléphone physique. Les tests navigateur du dépôt sont laissés à Qwen conformément au brief ; aucun fichier de `tests/` modifié par cette lane.
- Détecteur Impeccable exécuté une fois : mode dégradé (parseurs HTML/CSS absents), donc contraste calculé non évalué. Un avertissement `bounce-easing` sur le token préexistant `--ease-pop`, non introduit par ce chantier. Revue visuelle desktop et 320 px effectuée à la place, sans prétendre à un audit de contraste automatique.
- Aucun déploiement effectué.
