# Brief 15 — séquence d’apparition landing

Date : 03/12/2026 · branche `e-v2` · périmètre : `public/e/index.html` et ce rapport. Aucun changement de contenu ou de structure des sections.

## Livré

1. **Intro en trois temps** : la photo reste entièrement masquée pendant `DDSLogo.play({ speed: 1.2 })`. `openPhoto()` n’est appelé qu’après la fin de la pousse ; le voile s’ouvre ensuite en **1 575 ms**, logo visible. À la fin du voile : pause de **2 500 ms**, puis fondu du logo en **2 000 ms**. Le H1 et la ligne apparaissent ensuite à **1,8 s chacun**, stagger **350 ms**, titre d’abord. Timeout de secours porté à **11 000 ms**.
2. **Skip et modes statiques** : le skip au geste/nettoyage du logo est conservé à chaque étape et rend immédiatement le H1 et la ligne visibles. `?nointro` et reduced-motion restent immédiats ; sans JS, aucun état masqué.
3. **Sections plein écran** : `#huile` et son contenu ont `min-height: 100svh`, avec centrage vertical ; `#domaine` passe de 80 à **100svh**, texte centré. Contact inchangé et naturel.
4. **Huile élargie** : grille desktop 1,35 / 0,65 et largeur du packshot calculée à `var(--stage-max) × 1,35`, contrainte par la hauteur disponible (`100svh - 136px`) pour conserver la section dans l’écran. Adaptation mobile conservée.
5. **Eygalières à 20 %** : `clamp(11.2px, 3vw, 57.6px)` sur desktop et `clamp(11.2px, 3vw, 25.6px)` sur mobile, soit 20 % des anciennes valeurs 15vw/288px/128px/56px.
6. **Chorégraphies explicites** : remplacement du `ScrollTrigger.batch` global par une fonction `sequence` propre à chaque section, durée **1,2 s par élément**, décalage **300 ms**, `once: true`. Huile : fond → packshot → cadre ; domaine : photo → faits → lien ; galerie : première image → titre, puis chaque image à sa propre entrée ; contact : titre → Eygalières → coordonnées. Les médias utilisent opacité seule, les contenus opacité + déplacement. Reduced-motion ne reçoit aucun état initial ni animation.

## Vérifications

- `bash scripts/check-pages.sh` : **6/6 pages, 0 KO** (03/12/2026 20:17). JavaScript inline `node --check` et `git diff --check` : verts.
- Validation indépendante consignée dans [`reports/qwen-sequence.md`](qwen-sequence.md) : **75/75 tests unitaires + 10/10 intégration**. Couvre l’intro trois temps, le voile ~1575 ms, le fondu du logo, le skip, les sections 100svh, le CTA huile, Eygalières réduit, les staggers non simultanés, axe AA, 320 px et reduced-motion.
- Captures de séquence et contrôle visuel effectués par Qwen dans `/tmp/dds-e-v2/`, selon son rapport. Aucun fichier de test ou autre page modifié par cette lane.

**Aucun déploiement effectué** ; mise en production laissée à l’orchestrateur après revue.
