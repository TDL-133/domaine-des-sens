# Rapport Qwen — fix défilement ancres cultures (bloquant Sol)

**Bloquant Sol** : au clic sur une ancre cultures, le défilement SAUTAIT (0 → 1672 px entre deux images, bureau et mobile) au lieu de glisser. **Cause racine** : `/e/cultures/` a un `scroll-snap-type:y mandatory` sur desktop ET mobile ; ma précédente branche « ancre native sur snap mandatory » produisait un saut instantané partout, et le snap mandatory + le `scroll-behavior` natif court-circuitaient toute animation GSAP non neutralisée.

**Correctif (comportement, pas de masque)** :
- Glissé GSAP `power2.inOut` **~1,2 s pour tous** (desktop + mobile), `e.preventDefault()` + vraie ancre conservée (`history.replaceState`, accès URL/sans JS natifs).
- **Snap neutralisé pendant le trajet** (`scroll-snap-type:none` + `scroll-behavior:auto` inline), restauré à la fin → le snap mandatory ne court-circuite plus l'animation. `scrollTo({behavior:'auto'})` explicite à chaque frame (pas de smooth natif parasite).
- **Tween précédent tué à chaque nouveau clic** (chevauchement vigne→amande qui faisait tuer le nouveau tween par la garde) ; état snap/behavior original capturé une seule fois.
- **Garde de cession** : si un scroll externe (`scrollIntoView`) prend le relais (écart > 60 px), le tween se tue et restaure → pas de conflit avec la navigation native/tests.
- **Reduced-motion = immédiat** (saut `behavior:'auto'`, snap neutralisé le temps du saut), inchangé.

**PREUVE de défilement progressif** (échantillonnage `scrollY` par rAF pendant le glissé, test `cultures-ancres`) :
- Desktop : **131 positions distinctes**, 0 → 2507 px. Extrait : `0, 1, 2, 3, 5, 8, 12, 20, 32, 47, 74, 111, 158, 218, 309, 424, 565, 730, 929, 1162, 1410, 1673, 1924, 2164, 2353, 2457, 2501, 2507` (courbe ease-inOut : lent au départ, rapide au milieu, lent à l'arrivée — **pas un saut**).
- Mobile 390×844 : **133 positions distinctes**, 0 → 2339 px, même courbe progressive.
- Les positions intermédiaires sont stockées dans `integration-report.json` (`culturesGlideSamples`, `culturesGlideMobile`).

**Résultats : 83/83 unitaires + 22/22 intégration** (dont `cultures-ancres` avec preuve, `mobile-gestes`, `domaine-cultures-bureau`). Captures `/tmp/dds-e-v2/`. Commit `e-v2` poussé. Sol peut re-vérifier.
