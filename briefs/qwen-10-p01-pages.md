# Brief 10 — Qwen : pages intérieures P0/P1 + tests (GO Julien, plan Sol)

[de S11] Lis `design/SPEC-E-V2.md` (écart acté en tête) + `reports/sol-plan-priorites.md` + `reports/sol-avis-retours.md`. Périmètre STRICT : `public/e/boutique/`, `public/e/venir/`, `public/e/domaine/`, `public/e/cultures/`, `public/e/mentions-legales/`, `public/e/cart.js`, `tests/`, `reports/qwen-p01.md`. NE TOUCHE PAS `public/e/index.html` (Kimi refait l'accueil en flux naturel).

## Boutique (cœur de la vente)

1. Les 3 formats et leurs prix visibles dès le titre (déjà le cas : garder), **ordre croissant 25 cl → 50 cl → 2 L**, cadres/cadrages identiques, nom + prix lisibles sur une ligne (pas de nom trop petit).
2. **+/− par carte** : chaque carte a son sélecteur quantité et son ajout ; **le panier ne s'ouvre PAS automatiquement**. Confirmation texte près du bouton : « 3 × 25 cl ajoutées au panier » (annoncée `aria-live`), compteur du header à jour, lien « Voir le panier » visible. Ajouts successifs possibles sur plusieurs cartes.
3. **Supprimer le gros configurateur** de la boutique (redondant avec les cartes ; l'accueil garde le sien). Libère l'espace pour une section courte usages (table/cadeau/cuisine, contenu existant).
4. **Commande claire** dès la grille et dans le tiroir : « Commande par e-mail uniquement. Aucun paiement sur ce site. » Bouton « Préparer un e-mail » (mailto avec récapitulatif du panier dans le corps), adresse visible. Pas de page commande, pas de numéro, pas de livraison/retrait promis.
5. Panier : espace entre prix unitaire et +/− ; quantités/total/persistance (`dds-e-cart`) conservés ; `cart.js` adapté si besoin (contrat des tests unitaires : ne pas casser les fonctions existantes, ajouter plutôt).

## Autres pages

- `venir` : titre « Contact et accès » (H1 ou titre principal) ; route inchangée ; le reste pareil.
- Menu : « Contact » seulement si la place le permet, sinon garder « Venir » (choisir et noter).
- domaine/cultures/mentions : rien à changer hors cohérence panier/toast e-mail si présent.

## Tests (ton périmètre)

- `tests/e/integration.cjs` : RÉÉCRIS le parcours accueil pour le **flux naturel** (Kimi le livre pendant que tu écris) : 4 sections (#huile, #domaine, #contact), scroll natif libre (plusieurs wheel de suite déplacent réellement la page, pas de scène verrouillée), configurateur accueil fonctionnel (50 cl présélectionné, ordre 25/50/2 L), pas de numéros 01/06. Adapte aussi : boutique (ajouts sans ouverture auto, « Voir le panier », ordre croissant), commande e-mail (mailto avec récap), persistance cross-page, axe, mobile 320, reduced-motion, sans-JS.
- Lance `node --test cart.test.cjs static.test.cjs` + intégration complète : corrige TON périmètre ; si l'accueil n'est pas encore prêt, prépare les tests et note ce qui attend Kimi (ne modifie pas son fichier).

Rapport `reports/qwen-p01.md` : fait/tests/reste, 3 lignes de réponse max.
