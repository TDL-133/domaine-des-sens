# Brief 14 — Kimi front : 6 détails landing (Julien)

[de S11] Périmètre : `public/e/index.html` + `reports/kimi-details.md`. Qwen = autres pages + tests. Ne change rien d'autre que ces points.

1. **Intro : photo en fond TÔT, logo statique par-dessus.** La pousse du logo ne doit pas retenir le fond noir : commence l'ouverture de la photo dès que possible (idéalement pendant/après la pousse), le logo complet reste affiché statique par-dessus la photo pendant les ~2,5 s de pause, puis disparaît en douceur. On ne doit plus voir un écran noir qui attend.
2. **Disparition du noir 50 % plus lente** : le fondu du voile noir vers la photo ralenti ×1,5 (700 ms → ~1050 ms).
3. **CTA « Découvrir l'huile » déplacé** : le CTA quitte le hero (première photo) ; dans la section #huile, le cadre liquid glass contient maintenant le CTA « Découvrir l'huile » À LA PLACE du texte « L'olive et son huile » (lien vers /e/boutique/). Un seul cadre glass conservé.
4. **Assombrissement des images réduit de 50 %** : le voile/filtre sombre sur les photos de la landing est trop fort → diviser l'opacité de l'assombrissement par 2 (garder le texte lisible : ajuster au plus juste). ET **départ en haut de page au chargement** : `history.scrollRestoration = 'manual'` + retour en haut au load sauf ancre explicite (#...) — Julien a vu « la première image affichée = la troisième », probablement une restauration de scroll.
5. **Texte du header +50 % et graisse Black** : les liens du header (Domaine, Cultures, Boutique, Venir, Panier) : taille ×1,5 et `font-weight: 800` (Manrope Black, déjà en woff2 variable). Vérifie que ça tient à 320 px (réduire le gap plutôt que déborder).
6. **Arbre header : animation au hover/focus** pour montrer qu'il est cliquable : léger scale (1.06) + transition douce, ou petit balancement des feuilles si simple ; `:focus-visible` net conservé.
Vérifie : check-pages + captures (hero sans CTA, #huile avec CTA glass, header) + mesure du fondu noir ×1,5 + départ en haut au reload. Rapport `reports/kimi-details.md`, 2 lignes max.
