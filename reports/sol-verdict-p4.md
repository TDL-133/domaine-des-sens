# P4 — Non validé : les ancres de Cultures sautent au lieu de défiler doucement
- Version publique auditée le 06/12/2026 : Chrome bureau (1440 px) et mobile émulé (320/390 px). Safari sur iPhone réel reste à vérifier.
- **Bloquant — Cultures :** cliquer « La vigne » passe de 0 à 1 672 px entre deux images sur bureau, de 0 à 1 207 px sur mobile. Même saut sur Olive et Amande : [traces bureau](</tmp/dds-p4-audit.2lr9V4/cultures-confirm.json>) · [traces mobile](</tmp/dds-p4-audit.2lr9V4/cultures.json>).
- **Accueil :** le fondu démarre dès la fin du dessin, sans pause ni tap obligatoire. Intro complète en 5,1 s sur bureau (contre 10,2 s sur l’ancienne version testée), 3,9 s sur mobile et 0,84 s avec un tap précoce : elle n’est pas instantanée.
- **Bandeau :** 64 px sur les deux pages, accès au panier conservé. Sur Accueil, le nom est sous l’arbre qui dépasse sans couvrir le titre ; « Découvrir l’huile » est passé de 17 à 34 px.
- **Cultures :** photo et trois liens dès le premier écran ; à l’arrivée sur chaque section, illustration et texte sont visibles ensemble, y compris à 320 px.
- **Arrêts au défilement :** Huile et Domaine se calent à 64 px sur bureau ; arrêts et lecture à l’intérieur de la galerie vérifiés sur mobile. Cultures se cale à 64 px aux trois sections sur les deux.
- **Boutique intacte :** grille 25 cl / 11 €, 50 cl / 20 €, 2 L / 69 € ; ajout, total et récapitulatif `mailto:` vérifiés, sans envoi.
- **Mouvements réduits :** intro Accueil et arrêts désactivés ; ancres de Cultures immédiates, comme prévu. Aucun changement du site ni déploiement.
