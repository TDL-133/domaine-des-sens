# Brief 18 — Sol S47 : plan diaporama 100 % clic (Julien)

[de S11] Plan UNIQUEMENT, aucune exécution. Produit `reports/sol-plan-diaporama.md` + réponse chat ≤8 lignes.

Contexte : `/e/diaporama/index.html` = visionneuse en `<dialog>` (showModal) ouverte depuis la galerie de la landing. Aujourd'hui : piste `.v-track` en flex avec `scroll-snap-type: x mandatory` + `touch-action: pan-x` (défilement natif horizontal + swipe), boutons `#v-prev` / `#v-next` (← Précédente / Suivante →), `#v-close`, fonction JS `show(index)`. Le site a un header en Cormorant Garamond, reduced-motion respecté partout, tests Playwright + axe dans tests/e/, et la méthode = une modif à la fois validée visuellement par Julien, Sol vérifie, publication sur workers.dev après validation.

**Demande de Julien** : navigation du diaporama **uniquement par clics** (comme il dit « la version mobile »), y compris avec les flèches. On clique → ça défile/anime. Plus de défilement libre.

Questions posées à Julien (réponses à intégrer plus tard) : swipe mobile retiré aussi ? transition = glissement ou fondu ? compteur/points pour se situer ? flèches clavier ← → ? landing concernée ou juste la visionneuse ?

Le plan doit couvrir :
1. **Passage à une navigation pilotée** : retirer le scroll-snap/pan-x libre de la piste et piloter par `show(index)` avec une vraie transition (glissement ou fondu), boutons Précédente/Suivante toujours visibles, état disabled aux extrémités ou boucle (recommande), **flèches clavier** ←/→, Home/Fin, Échap pour fermer. Focus et aria : `aria-roledescription="carousel"`, slide courant annoncé, compteur « n / 4 » recommandé.
2. **Ce qu'on préserve** : ouverture depuis la galerie, vraies images existantes, reduced-motion = transition instantanée, panier et header inchangés, accès direct et sans-JS lisible.
3. **Risques** : ne pas casser le dialog/focus trap, le retour à la galerie, les tests existants (diaporama déjà couvert dans integration.cjs), mobile 320 px.
4. **Découpage en petites étapes validées une par une** (comme la série précédente), avec pour chacune ce que Julien verra + le test associé, et le responsable proposé (Qwen exécute, Sol vérifie).
