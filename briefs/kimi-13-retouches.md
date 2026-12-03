# Brief 13 — Kimi front : 6 retouches landing (Julien, précises)

[de S11] Périmètre : `public/e/index.html` + `reports/kimi-retouches.md`. Qwen gère les autres pages et les tests. Aucun changement de structure des sections.

1. **Supprimer le CTA « Découvrir nos huiles »** de la section #huile (et son JS mort éventuel).
2. **Supprimer la phrase « AOP bio, pressée au moulin. »** de #huile. La section ne garde que la photo trio + **UN SEUL cadre liquid glass** contenant le titre/évocation courte (pas de phrase AOP, pas de CTA). Vérifie qu'il n'y a pas d'autre cadre glass concurrent sur la landing : un seul sur toute la page (les autres zones restent sans verre).
3. **« Toute l'histoire » en italique** (lien dans #domaine).
4. **Pause du logo de présentation** : après la pousse (speed 1.2), le logo complet reste affiché **2,5 s** en plein écran avant l'ouverture de la photo. Toujours skippable au geste, à chaque chargement, ?nointro/reduced-motion inchangés. Adapte le timeout de secours (6,5 s → ~9 s) et la mesure dans ton rapport.
5. **Arbre de fin = pousse feuille par feuille** : remplace le simple fondu de `.end-tree` par l'animation complète du logo (DDSLogo.play, speed 1.2) déclenchée à l'arrivée dans la vue, une seule fois, reduced-motion = statique. On doit retrouver les feuilles qui éclosent sur le site.
6. **Arbre header +100 %** : passe l'arbre du header de 38 px à **76 px** (zone de lien ≥44 px conservée, header 64 px peut passer à ~88 px si nécessaire pour ne pas couper, reste élégant sur mobile : 48-56 px max au choix).
Vérifie : check-pages + captures #huile (un seul cadre), intro avec pause, arbre de fin animé, header. Rapport `reports/kimi-retouches.md`, 2 lignes max.
