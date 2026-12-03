# Brief 15 — Kimi front : séquence d'apparition landing (Julien)

[de S11] Périmètre : `public/e/index.html` + `reports/kimi-sequence.md`. Qwen = autres pages + tests. Pas de changement de contenu ni de structure.

1. **Intro en 3 temps** : ① pousse du logo ENTIÈREMENT en fond noir (ne pas ouvrir la photo pendant la pousse) ; ② à la fin de la pousse, le voile noir s'efface en **~1575 ms** (50 % plus lent que les 1050 ms actuels), logo toujours affiché ; ③ pause d'affichage (~2,5 s) puis le logo disparaît en **fondu de 2000 ms**. Ensuite, le contenu du hero apparaît **lentement** (~1,8 s, séquencé titre puis ligne). Skippable au geste comme avant, ?nointro/reduced-motion inchangés, timeout de secours ajusté (~11 s).
2. **Sections plein écran** : `#huile` et `#domaine` à **100svh** (comme la galerie), contenu centré verticalement ; photo de l'huile élargie d'environ 35 %. Contact : naturel.
3. **Mot géant « Eygalières » réduit à 20 %** de sa taille actuelle sur la landing (city tour, section contact). Qwen applique aussi sur /e/venir/.
4. **Séquence d'apparition au scroll** : chaque section a une chorégraphie explicite au lieu d'apparitions simultanées : voile/image d'abord, puis titre, puis contenu (stagger 250-350 ms, durées ~1,2 s par élément). Rien ne doit apparaître « d'un coup » : une image ou un texte à la fois. Une seule fois par élément, reduced-motion = statique immédiat.
Vérifie : check-pages + captures (intro 3 temps, #huile 100svh, Eygalières réduit, séquence). Rapport `reports/kimi-sequence.md`, 2 lignes max. NE déploie pas : l'orchestrateur s'en charge après revue.
