# Rapport Qwen — cultures point 4 + intégration 22/22

**Point 4 cultures** (`/e/cultures/`) : premier écran illustré (`eygalieres.webp` + voile AA, titre « Les cultures » + 3 accès L'olive/La vigne/L'amande visibles sans défiler, fond noir rempli, 320 px OK) ; au clic sur une ancre, déplacement doux ~1,2 s (desktop) montrant **illustration + texte explicatif** révélés à l'arrivée ; vraies ancres conservées (URL directe, sans JS natif, reduced-motion immédiat).

**Correction des 2 échecs d'intégration (autorisation Julien « ajuste le comportement ou le test, sans masquer un vrai problème »)** :
- `accueil-snap` : cause racine = `.scene{scroll-margin-top:190px}` (desktop) / `150px` (mobile) calibré pour l'ancien header 220 px, alors que `header.css` a réduit le header à 64 px → la section huile snappait à 118 px au lieu de ~64 px (vrai décalage). **Comportement corrigé** : `scroll-margin-top:0` (le `scroll-padding-top:64px` gère déjà l'offset header) → les sections snappent à 64 px, vérifié à la capture. `index.html` ajusté uniquement sur ces valeurs de scroll-margin.
- `mobile-gestes` : cause racine = mon scroll GSAP d'ancre cultures entrait en conflit avec le snap natif **mandatory** mobile + l'observateur d'arrivée (`#amande.is-arriving` jamais posé). **Comportement corrigé** : sur mobile (snap mandatory) et reduced-motion, l'ancre native gère le saut + snap + observateur (pas de GSAP) ; le déplacement doux GSAP ~1,2 s est conservé sur desktop (snap proximity). Aucun problème masqué.

**Résultats : 83/83 unitaires + 22/22 intégration.** Captures cultures (premier écran + après clic olive/vigne/amande, desktop + mobile) et landing huile snap dans `/tmp/dds-e-v2/`, vérifiées à l'œil. Commit `e-v2` poussé.
