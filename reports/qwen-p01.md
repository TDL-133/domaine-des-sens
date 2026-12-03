# Rapport Qwen — P0/P1 pages intérieures + tests (brief 10, GO Julien)

Branche `e-v2`. Périmètre strict respecté : `public/e/{boutique,venir,domaine,cultures,mentions-legales}/`, `public/e/cart.js`, `tests/`. **`public/e/index.html` NON touché** (Kimi).

## Fait

### Boutique (`public/e/boutique/index.html`)
- **Ordre croissant 25 cl → 50 cl → 2 L** (11 / 20 / 69 €, prix du site inchangés, à reconfirmer client). Cadres/cadrages identiques (figure carrée 1:1, `object-fit:cover`).
- **Format + prix sur une ligne** : grand format serif (clamp 32–44 px) + prix à droite (clamp 18–22 px), type de produit en sous-titre lisible (« Huile d'olive » / « Bidon d'huile d'olive »). Choix : le format est le nom distinctif de la carte (cf. avis Sol « format et prix sur la même ligne »), le nom complet reste en sous-titre + `data-name` (panier) + `alt`.
- **+/− et ajout PAR CARTE** : chaque carte a son sélecteur quantité (`aria-live`) et son bouton « Ajouter au panier ». **Le tiroir ne s'ouvre PAS automatiquement.** Confirmation près du bouton « 3 × 25 cl ajoutées au panier » (`aria-live`), compteur header à jour, focus conservé sur la carte. Ajouts successifs multi-cartes possibles.
- Lien **« Voir le panier »** visible sous la grille (ouvre le tiroir sur demande).
- **Gros configurateur supprimé** (redondant ; un seul configurateur par surface, conservé à l'accueil). Espace libéré → section courte **usages** « À table, en cadeau, en cuisine » (contenu existant : table / cadeau / cuisine).
- **Commande claire** dès la grille ET dans le tiroir : « Commande par e-mail uniquement. Aucun paiement sur ce site. » Bouton **« Préparer un e-mail »** → `mailto:` avec récapitulatif du panier dans le corps (lignes, total, message cadeau), adresse visible. Pas de page Commande, pas de numéro, pas de promesse livraison/retrait.
- Tiroir : **espace entre prix unitaire et +/−** (`small` margin-bottom 12 px). Quantités / total / persistance `dds-e-cart` conservés.

### Venir (`public/e/venir/`)
- **H1 « Contact et accès »** (titre principal), route `/e/venir/` inchangée. Eygalières conservé en sous-titre du hero. Adresse, itinéraire (`rel="noopener"`), formulaire mailto non connecté inchangés.
- **Menu : « Venir » conservé** (choix noté : « Contact et accès » trop long pour la nav à 320 px ; cf. P1.3 « sinon garder Venir »).
- Tiroir aligné commande e-mail.

### domaine / cultures / mentions-legales
- **Rien d'autre changé** que la cohérence panier/toast e-mail : bouton « Préparer un e-mail » + récap `mailto`, mention « Commande par e-mail uniquement. Aucun paiement sur ce site. », toast « Brouillon d'e-mail ouvert — envoyez-le vous-même », espace prix unitaire/+/−. Le reste (contenu, frise, nav) intact.

### `public/e/cart.js`
- **Ajout** de `orderEmail(cart, {gift, giftMessage})` → URL `mailto:` avec récap (pure, sans DOM). Contrat existant intact (`formatPrice`, `addItem`, `changeQuantity`, `totals` inchangés).

## Tests (périmètre `tests/`)
- `cart.test.cjs` : +3 tests `orderEmail` (récap + total + cadeau, panier vide, cadeau sans message). **8/8**.
- `static.test.cjs` : boutique réécrit (ordre croissant, format+prix une ligne, +/− par carte, confirmation `aria-live`, « Voir le panier », pas d'ouverture auto, commande e-mail, pas de configurateur) ; venir H1 « Contact et accès » ; cohérence e-mail cross-page ; test reduced-motion accueil adapté au flux naturel. **58/58**.
- `integration.cjs` : **réécrit pour le flux naturel** (4 sections #huile/#domaine/#contact, défilement natif libre vérifié comportementalement — sections `relative`+`visible`, rafale molette, retour haut ; configurateur 50 cl présélectionné ordre 25/50/2 L ; plus de 01/06). Boutique (ajouts sans ouverture auto, « Voir le panier », mailto récap, persistance), venir, pages éditoriales (commande e-mail + focus), sans-JS, mobile 320, reduced-motion, intro-skip. **9/9 sections**.
- **Total : 66/66 unitaires + 9/9 intégration.** Captures `/tmp/dds-e-v2/`. Vérifié à l'œil : boutique desktop + 320, tiroir, venir 320, accueil naturel.

## Reste / points pour l'orchestrateur
- **Accueil = Kimi.** Son flux naturel est livré dans le working tree (`index.html` non commité par moi). Mes tests accueil le valident (9/9). À commiter par Kimi.
- **Cohérence e-mail accueil (Kimi)** : le configurateur de l'accueil affiche encore « Commande par e-mail — la commande en ligne arrive bientôt ». À aligner sur « Commande par e-mail uniquement. Aucun paiement sur ce site. » + « Préparer un e-mail » (P0.4). Hors de mon périmètre, non modifié.
- Prix 11/20/69 € et e-mail `contact@` : à reconfirmer client (cf. SPEC, `inventory/photos-manquantes.md`).
- Photos gourmandes (P1.2) : dépend client, non bloquant.
- Aucun déploiement, aucun DNS, shop non connecté (mailto). Commit sur `e-v2` + push.
