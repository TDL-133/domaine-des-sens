# Brief 10 — Kimi front : accueil en défilement naturel (GO Julien, plan Sol P0)

[de S11] Lis `design/SPEC-E-V2.md` (écart acté en tête) + `reports/sol-plan-priorites.md`. Périmètre STRICT : `public/e/index.html` uniquement + `reports/kimi-flux.md`. Ne touche PAS à `tests/` (Qwen les réécrit contre ce nouveau comportement), ni aux autres pages.

## Objectif

Fin du diaporama : l'accueil devient une page à **défilement naturel dans les deux sens**, desktop et mobile. **4 sections** :

1. **Eygalières** : la photo plein écran (intro logo ×2 conservée, skippable, à chaque chargement), titre « Huile d'olive du Domaine des Sens » + sous-titre terroir court + CTA « Découvrir l'huile » (ancre vers la section 2). On doit comprendre IMMÉDIATEMENT ce qui se vend.
2. **L'olive et son huile** : `trio.webp` ou packshot généreux + le configurateur existant (conservé tel quel : formats, quantité, ajout panier, ids) + lien « Voir les formats » vers `/e/boutique/`. Ordre des formats 25 cl → 50 cl → 2 L, **50 cl présélectionné**.
3. **Le domaine, court** : 1 photo (bergerie) + texte bref existant + 2 faits : acquisition 2020, première huile en bouteille novembre 2023 + lien « Toute l'histoire » vers `/e/domaine/`. SUPPRIMER les étapes de frise 2017–2024 de l'accueil (elles restent sur /e/domaine/). Les cultures (olive/vigne/amande) quittent aussi l'accueil : un lien discret vers `/e/cultures/` suffit.
4. **Contact et accès** : reprendre le contenu de la scène Venir (adresse, mailto, itinéraire) + pied identique aux autres pages si simple (sinon laisser, le noter).

## Navigation et repères

- **Aucune interception** molette/trackpad/tactile en fonctionnement normal : scroll natif libre haut/bas. Supprimer toute la mécanique wheel/swipe/clavier de changement de scène (y compris accumulateur et verrous).
- **Ancres nommées** : `#huile`, `#domaine`, `#contact` + liens dans le header (Domaine → `/e/domaine/`, Cultures → `/e/cultures/`, Boutique → `/e/boutique/`, Contact → `/e/venir/` restent le menu des pages ; les ancres servent le repère DANS l'accueil : petit indicateur de section courante texte, pas de numéros `01/06`, pas de rail à points seuls).
- Header : barre 64 px opaque après ~100 px (comportement luxe existant conservé), transparent sur le hero.
- Animations d'apparition : réutiliser les révélations douces existantes (300 ms), images Histoire : sens bas→haut si déjà présent, sinon sans importance. Aucune scène fixe ni `overflow:hidden` sur body en mode normal.
- Reduced-motion et sans-JS : page entière lisible, aucune animation requise. `?nointro` conserve son effet.

## Vérifications avant livraison

- `bash scripts/check-pages.sh` vert (hors tests navigateur, faits par Qwen).
- Contrôle manuel Playwright : scroll natif libre (plusieurs wheel de suite déplacent la page sans être avalés), aucune section ne se verrouille, retour haut possible, 320 px sans débordement, reduced-motion OK. Note les résultats dans `reports/kimi-flux.md` avec les limites éventuelles. 3 lignes de réponse max.
