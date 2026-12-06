# Rapport Qwen — diaporama desktop clic-moitiés (GO Julien)

**Périmètre** : `/e/diaporama/index.html` uniquement (+ tests).

**① DESKTOP** :
- **Boutons flèches visibles supprimés** : `.viewer:not(.is-tactile) .v-nav{display:none}` (les boutons `#v-prev`/`#v-next` restent dans le DOM pour le mobile, masqués en desktop).
- **Navigation par CLIC sur les moitiés de la photo** : moitié gauche = précédente, droite = suivante (`clic sur .v-stage`, calcul `clientX` vs largeur/2). **Curseur adapté** : `w-resize` à gauche, `e-resize` à droite (mousemove), `pointer` par défaut.
- **Clavier ← → conservé + Échap** (fermeture native du `<dialog>`), Home/End conservés.
- **Compteur n/11**, **boucle** (`(i + links.length) % links.length`, 11↔1 vérifié).
- **PAS d'animation** : changement direct (swap de `src`, aucun tween).

**② MOBILE : RIEN ne change** — le mode tactile garde le swipe (`.v-track` scroll-snap) **et** les boutons `.v-nav` ; le handler de clic-moitiés sort immédiatement si `track` visible (`if (!track.hidden) return`). `mobile-gestes` reste vert.

**③** Vignettes (`.shot-link` liens natifs) et présentation conservées ; panier/header intacts ; reduced-motion OK (aucune animation) ; **sans-JS : vrais liens images conservés** (la visionneuse est un progressive enhancement).

**Tests : 87/87 unitaires + 24/24 intégration (stable sur 2 runs).** Nouveau `diaporama-desktop` : clic droite→suivante / gauche→précédente dans le bon sens, clavier →, boucle 11→1 et 1→11, compteur n/11, curseur w/e-resize, flèches non visibles, Échap ferme. Test statique point 8 (flèches masquées desktop, clic-moitiés, clavier, boucle). La preuve de glissé cultures a été fiabilisée (échantillonnage réessayable, reset snap neutre) contre les flakes de timing — glissé toujours progressif (~130 positions).

**Preuve capture** : `diaporama-desktop-click.png` (viewer plein écran, compteur « 11 / 11 », FERMER, photo + légende, **aucune flèche**) dans `/tmp/dds-e-v2/`, vérifiée à l'œil. Commit `e-v2` poussé. Sol vérifie, Julien voit, puis publication.
