# Rapport Qwen — ouverture du panier au premier ajout (point 6 Julien)

**Fait** (`/e/boutique/`, handler d'ajout par carte uniquement) :
- Le tiroir panier s'ouvre après « Ajouter au panier » **UNIQUEMENT quand le panier passe de vide à rempli** (`const wasEmpty = C.totals(cart).count === 0` avant l'ajout ; `if (wasEmpty) openCart()`). Premier ajout → tiroir ouvert, **focus dans le tiroir**.
- **Après fermeture, les ajouts suivants ne rouvrent pas** : confirmation près du bouton (« N × format ajoutées au panier », `aria-live`) + compteur header à jour.
- **« Panier » (header) et « Voir le panier »** rouvrent le tiroir à tout moment (inchangé).
- **Les +/− de quantité (cartes et tiroir) ne déclenchent jamais l'ouverture.**
- **Échap ferme et rend le focus au bouton d'ajout** (`openCart` mémorise `lastFocus`, `closeCart` le restaure).
- **Rechargement avec panier non vide** → l'ajout suivant n'ouvre pas ; **panier vidé** → le prochain ajout ouvre à nouveau (testé).
- **Grille, formats (25/50/2 L) et prix (11/20/69 €) inchangés.**

**Tests : 86/86 unitaires + 23/23 intégration.** `boutique-desktop` vérifie : 1er ajout ouvre + focus dedans ; +/− quantité sans ouverture ; Échap ferme + rend le focus au bouton d'ajout ; ajout suivant sans réouverture (confirmation + compteur) ; rechargement non vide → pas d'ouverture ; panier vidé → rouvre. Test statique point 6 (`wasEmpty` + `if (wasEmpty) openCart()`, +/− sans `openCart`).

**Preuves captures** : `boutique-premier-ajout.png` (tiroir ouvert, focus dedans, total 11 €) et `boutique-ajout-suivant.png` (tiroir fermé, compteur « Panier 2 », grille intacte) dans `/tmp/dds-e-v2/`, vérifiées à l'œil. Commit `e-v2` poussé. Sol vérifie puis publication.
