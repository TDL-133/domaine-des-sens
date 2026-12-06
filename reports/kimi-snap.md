# Kimi — correction snap et gestes mobiles

Date : 06/12/2026 · branche `e-v2` · périmètre : `public/e/index.html` et ce rapport. Aucun test modifié dans le livrable final.

## Diagnostic

- Échec reproduit : `accueil-snap` attendait un rappel à 908 px et obtenait 854 px ; `mobile-gestes` expirait dans `waitForFunction`.
- Cause : les `scroll-margin-top` ajoutés pour protéger les ancres du logo avaient été appliqués globalement à toutes les sections. Or `scroll-margin` modifie aussi la position des points de snap, pas seulement les ancres.
- Sur desktop, les sections 100svh `#huile` et `#domaine` ne revenaient donc plus sur leur point de snap attendu.
- Sur mobile, la marge de 150 px appliquée à la galerie longue provoquait en plus un retour au domaine lors d’un déplacement à l’intérieur de la galerie. Mesure avant correction à 320 px : position demandée **2014,53 px**, position obtenue **576 px** au lieu de rester dans la galerie.

## Correction

- **Desktop** : `scroll-margin-top: 0` sur les sections de base, donc snap de proximité de `#accueil`, `#huile` et `#domaine` basé uniquement sur le `scroll-padding-top: 64px`. Offset généreux de 190 px limité à `.s-gallery` et `.s-come`, ainsi qu’aux titres ciblés directement, pour préserver la correction d’ancre sous le bloc logo.
- **Mobile tactile** : `scroll-margin-top: 0` sur les sections, titres, galerie et contact. Le `scroll-snap-type: y mandatory`, les arrêts à 64 px et la lecture libre des zones longues redeviennent cohérents.
- Aucune modification des sections 100svh, du geste tactile, du JS de défilement ou des autres pages.

## Tests et livraison

- `tests/e/integration.cjs` est **inchangé** dans le diff final. Une adaptation temporaire de l’offset galerie a été retirée après identification du vrai bug CSS : les tests existants restent le bon contrat.
- Plusieurs runs ont été perturbés par des suites concurrentes utilisant le même port 4194 (`ERR_CONNECTION_REFUSED` / arrêt du serveur de test), sans lien avec le code. Les runs ont été sérialisés.
- Rapport final relu : `/tmp/dds-e-v2/integration-report.json`, `testedAt: 2026-12-06T18:23:22.401Z`, **22 sections, 22 pass, 0 fail**. Cela inclut `accueil-snap`, `mobile-gestes` et `cultures-ancres`.
- Artefacts et captures : `/tmp/dds-e-v2/`.

Aucun déploiement effectué.
