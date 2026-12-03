# Brief 3 — Sol S47 : plan priorisé (analyse + tâches), aucune exécution

[de S11] Julien : « faisons un plan avec Sol pour prioriser et analyser les tâches, ne fais rien d'autre ».
Produis `reports/sol-plan-priorites.md` : analyse + plan P0/P1/P2 (impact, effort, responsable proposé parmi Kimi front / Qwen / DeepSeek / client, et comment vérifier). Réponse chat ≤10 lignes. Lecture seule : ne modifie rien d'autre. Tu peux relire notre code et tes rapports précédents (`reports/sol-avis-retours.md`, `reports/estoublon-audit.md`, `design/SPEC-E-V2.md`).

## Retour 1 — utilisatrice qui teste la démo (verbatim condensé, mots conservés)

- Logo : « est-ce que ce n'est pas plutôt un petit arbre plutôt que DDS ? ». « Défiler, OK, on comprend. »
- « Les numéros, je trouve que 1, 6, on comprend pas trop ce que ça veut dire » (numéros de scènes).
- « Tes noirs sont pas tout à fait les mêmes que le fond de l'illustration » (détail ; DeepSeek a uniformisé les gravures en #0c0b09 depuis — à vérifier).
- « Au shop ils vendent que l'huile d'olive ? » → oui. « Le but c'est surtout de vendre de l'huile d'olive. On vend beaucoup le domaine, ça pourrait faire un peu location de lieu. J'ai envie de rentrer au cœur du produit, au cœur de l'olive. »
- « Dans les illustrations on voit un peu partout sauf dans l'olive. C'est très illustratif mais ça manque de gourmandise, ça jute pas. »
- « Je peux monter, redescendre ? » … « c'est pas très instinctif de monter, redescendre au tactile. »
- « Là tu me fais défiler des années. 2021, 2022, 2023, je m'en fous un peu en fait. J'ai envie d'un défilement plus visuel. »
- « Je comprends que je passe d'une page à l'autre. Après je suis perdue. Comme ça fait que des diapositives, c'est comme un PowerPoint, je sais plus où je suis dans le PowerPoint. »

## Retour 2 — texte de Robin

Déjà dans `briefs/sol-02-avis-retours.md`, ton avis dans `reports/sol-avis-retours.md` (ajouts sans ouvrir le panier, ordre croissant des formats, cadres cohérents, « Contact et accès », page Commande factice à éviter, précautions déploiement).

## Ce que le plan doit trancher

1. **Produit d'abord** : comment recentrer accueil + boutique sur l'huile (cœur olive, gourmandise) sans perdre le récit du lieu qui fait le premium. Où mettre le produit dans les scènes ? Quels visuels manquent au client (lien `inventory/photos-manquantes.md`) et que peut-on faire avec les images actuelles ?
2. **Histoire** : la frise 2017–2024 en scènes multiples = ennui (« je m'en fous »). Réduire à quoi, où ?
3. **Navigation** : effet « PowerPoint », repères perdus, tactile. Options concrètes (progression explicite, noms de scènes plutôt que numéros, sortie scroll libre, structure plus simple ?) avec recommandation argumentée — c'est le cœur de son insatisfaction.
4. **Détails** : numéros de scènes, logo arbre vs DDS, noirs, formats/ajouts panier (ton avis précédent).
5. Ordre réel de mise en œuvre et ce qui attend le client (photos gourmandes : macro olives, filet d'huile, bouteilles détourées).

Priorise par impact sur la démo client et la vente, pas par préférence technique. Reste concret : chaque tâche = 1-3 lignes, pas de nouvelle architecture.
