# Brief 17 — Sol S47 : plan séquentiel + critique (Julien)

[de S11] Julien change de méthode : **une modif à la fois, et il voit le résultat avant de passer à la suivante.** Pour l'instant : PLAN + retour critique, AUCUNE exécution. Lis `design/SPEC-E-V2.md`, `reports/sol-plan-priorites.md`, `reports/sol-avis-retours.md` si utile. Produit `reports/sol-plan-retours.md` + réponse chat ≤10 lignes.

## Retours à analyser (texte de Julien)
1. **Hero** : doit s'afficher toute seule juste après l'animation d'ouverture ; aujourd'hui il faut cliquer, on croit à un bug.
2. **Logo nav** : logo complet (icône + nom du domaine en dessous), remonté (actuellement au milieu de la barre).
3. **Section 2** : pas claire ; montrer directement la boutique en images à cet endroit (au lieu d'un clic).
4. **One page** : « on avait parlé d'une seule page très claire, sans sous-pages. Or Domaine, Cultures, Boutique et Venir renvoient vers les mêmes sections et les mêmes pages qu'on n'aimait pas hier. Est-ce qu'on les garde vraiment ? » — ⚠️ contredit le multipage construit et validé : donne ton analyse critique (garder, fusionner, ou revenir au one-page, avec les conséquences).
5. **Cultures** : le fond noir fait vide à l'arrivée.
6. **Olive/Vigne/Amande** : au clic, une animation doit amener jusqu'à la section.
7. **Boutique** : très bien, ne rien changer.
8. **Venir** : renommer « Contact ».
9. **Ajout au panier** : le panier doit S'OUVRIR au clic pour voir l'ajout — ⚠️ contredit notre choix « ajouts sans ouverture auto » (recommandé par toi, appliqué) : propose un compromis si utile (ouverture au 1er ajout seulement ? confirmation plus visible ?).
10. **« Commander par email »** : la formulation semble bizarre — évalue et propose mieux (actuellement « Préparer un e-mail » / « Commande par e-mail uniquement »).

## Ce que le plan doit produire
- Une **liste ordonnée de petites modifications** (une à la fois), chacune avec : contenu exact, page/fichier, responsable proposé (Kimi front / Qwen), **ce que Julien doit voir pour valider avant de passer à la suivante**, et le test rapide associé.
- Ta **critique franche** des demandes (contradictions, risques UX, ce qui est déjà fait ou pas) : priorise ce qui améliore vraiment la démo, signale ce qui serait une régression.
- Commence par les points qui ressemblent à des BUGS (hero qui ne s'affiche pas seul, logo mal placé) avant les choix de fond.
