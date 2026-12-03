# Brief 12 — douceur de la landing

Date : 03/12/2026 · branche `e-v2` · périmètre : `public/e/index.html` et ce rapport. Les précisions prioritaires de Julien sont intégrées.

## Livré

- **Intro ralentie** : `DDSLogo.play({ speed: 1.2 })`, toujours skippable et rejouée à chaque chargement. `?nointro` et reduced-motion inchangés. Timeout de secours porté à 6,5 s pour ne pas couper l’ouverture ralentie. Ouverture automatique mesurée à 3,95 s lors du contrôle local, puis bouton « Passer » revérifié au rechargement.
- **Arbre animé uniquement aux deux extrémités** : pousse du logo à l’intro ; arbre final `.end-tree`, juste avant `#contact`, en fondu/échelle `0.92 → 1` et opacité sur **1,2 s**, une seule fois. Aucun arbre animé dans les autres sections.
- **Séparateurs** : quatre arbres sobres sans filets pseudo-elements ni lignes latérales. Les arbres intermédiaires restent statiques.
- **`#huile` sans shop** : configurateur et tout son JS retirés (formats, quantités, ajout, prix) ; image `trio.webp`, une phrase et CTA « Découvrir nos huiles » vers `/e/boutique/`. Le tiroir panier, son compteur et la commande mailto restent fonctionnels depuis le header pour un panier déjà enregistré. `cart.js` et les autres pages ne sont pas modifiés.
- **Landing allégée** : hero = H1, courte ligne Eygalières et CTA ; huile = photo, ligne « AOP bio, pressée au moulin. » et CTA ; domaine = photo, deux faits très courts (« Acquisition », « Première huile ») et « Toute l’histoire ». Descriptifs et lien Cultures retirés du contenu de la landing ; la navigation globale vers `/e/cultures/` reste inchangée.
- **Galerie plein écran** : nouvelle `#galerie` entre domaine et contact, quatre images existantes (`IMG_7651-scaled.webp`, `scions.webp`, `panneau.webp`, `vignes.webp`), chacune à **100svh**, en succession verticale native, sans grille ni carrousel. Titre discret sur la première image et alt fidèles. Aucune des deux photos de récolte à éviter n’est utilisée.
- **Apparitions** : révélations existantes de 800 ms avec stagger 100 ms, une seule fois. Reduced-motion et sans JS : aucun état masqué, contenu visible. Les ids existants sont inchangés ; seul le nouvel id `galerie` est ajouté, avec son repère « Images ».

## Vérifications

- `bash scripts/check-pages.sh` : **6/6 pages, 0 KO** (03/12/2026 19:04) ; 15 images de l’accueil avec `alt`, toutes les références locales résolues.
- `node --check` du JavaScript inline et `git diff --check` : verts.
- Playwright desktop 1440 × 900 : ordre `accueil`, `huile`, `domaine`, `galerie`, `contact` ; aucun configurateur ; quatre images de galerie mesurées à 900 px ; quatre séparateurs sans filet ; seul `.end-tree` possède un état d’animation. Arbre final revenu à opacité 1 après 1,2 s, sans replay.
- Mobile émulé 320 × 800 : aucune largeur débordante, quatre images mesurées à 800 px ; captures hero, huile et galerie relues.
- Reduced-motion : intro sautée, tous les éléments `.a`, `.sp` et `.end-tree` à opacité 1 sans style inline d’animation. Sans JS : contenu visible.
- Panier préenregistré : compteur 1, ouverture depuis le header et total 20 € vérifiés. Aucune erreur JavaScript/HTTP dans le parcours.
- Captures relues dans `/tmp/dds-e-v2-kimi/` : `douceur-hero-desktop.png`, `douceur-huile-desktop.png`, `douceur-galerie-desktop.png` et leurs trois équivalents mobile.

Aucun fichier de test modifié par cette lane, aucun déploiement. Validation Qwen communiquée par l’orchestrateur : **69/69 + 9/9 verts**. Dernière retouche Julien appliquée : seule la ligne « AOP bio, pressée au moulin. » subsiste dans `#huile`, avec les deux faits courts « Acquisition » et « Première huile » dans `#domaine`.

## Retouche pré-déploiement — suppression du rail `chapters`

- Markup `<nav class="chapters">`, styles desktop/mobile/noscript, token `--z-chapters`, token `--chapter-label-max` et JS `chapLinks` / `aria-current="location"` entièrement supprimés. Les références `inert` du tiroir à ce rail sont également retirées ; header, ancres CTA et panier restent fonctionnels.
- Recherche finale : aucune occurrence `chapters`, `chapLinks`, `z-chapters`, `chapter-label` ou `aria-current="location"` dans `public/e/index.html`.
- `bash scripts/check-pages.sh` : **0 KO**. `node --test tests/e/cart.test.cjs tests/e/static.test.cjs` : **69/69 verts**. JavaScript inline et `git diff --check` : verts.
- `tests/e/integration.cjs` ne contient **aucune référence** à `.chapters`, `#chapters` ou `chapters` : aucun ajustement à signaler à Qwen S44. Fichiers de tests non modifiés.
