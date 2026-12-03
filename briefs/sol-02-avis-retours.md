# Brief 2 — Sol S47 : avis critique sur des changements proposés par un autre développeur

[de S11] Julien te demande ton avis. Réponse ≤10 lignes dans le chat + `reports/sol-avis-retours.md`. Lecture seule, ne modifie rien.

Contexte : notre E-v2 (6 pages, boutique NON connectée, checkout = mailto, SPEC `design/SPEC-E-V2.md`). Un autre développeur (Robin, repo d'origine) vient de faire les changements suivants. Évalue : UX, honnêteté d'une démo non connectée, cohérence avec notre travail, risques techniques. Sois direct et concret, avec ce que tu recommandes de reprendre ou pas chez nous.

--- TEXTE À ÉVALUER ---
Accueil : images de la scène Histoire apparaissent du bas vers le haut ; navigation de droite = simples points (plus de gros bloc) ; formats d'huile dans l'ordre 25 cl, 50 cl, 2 L (50 cl par défaut) ; « Venir au domaine » devient « Contact et accès », menu « Venir » devient « Contact » ; dernière scène arrive comme les précédentes, le texte ne s'affiche plus sur la section huile.
Boutique : 3 huiles présentées pareil (même cadre/format), ordre 25/50/2 L ; noms en petit avec prix à côté ; chaque huile a son sélecteur +/−, on peut en ajouter plusieurs sans ouvrir le panier, le bouton confirme « Ajoutée »/« 3 ajoutées » ; la mention « La commande en ligne arrive bientôt » est retirée.
Panier : espace entre prix unité et +/− ; « Commander » mène à une nouvelle page de commande.
Nouvelle page Commande (maquette) : récapitulatif modifiable, coordonnées, retrait au domaine (offert) ou livraison (frais « à confirmer »), petit mot pour le colis, paiement, confirmation avec numéro de commande ; mention « aucun paiement ni envoi réel ».
Code : 2 scripts inutiles retirés de l'accueil ; images des scènes préchargées ; tests mis à jour, 61 passent.
Mise en ligne : site sur domainedesens.everbase.fr ; Julien invité sur GitHub avec droit de modifier ; branche e-v2 devenue principale ; déploiement automatique à chaque modification, actif seulement quand une clé Cloudflare sera ajoutée ; README-MODIFIER.md pour Julien.
--- FIN ---

Points à couvrir : ① retrait de la mention « commande bientôt » + page Commande avec confirmation et numéro : risque de faire croire à une vraie commande ? ② ordre des formats 25/50/2 L vs notre 50/25/2 L et notre défaut 50 cl ; ③ ajouts multiples sans ouvrir le panier vs notre ouverture automatique ; ④ renommage Venir→Contact ; ⑤ déploiement automatique + clé Cloudflare : précautions ; ⑥ ce que tu garderais en priorité chez nous.
