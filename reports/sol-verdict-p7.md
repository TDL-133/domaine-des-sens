# P7 — Validé sur `824210f`, Chrome local `:4173` (1440 px et 320 px émulés)
- Les 7 tiroirs affichent « Préparer ma commande par e-mail » et l’aide exacte demandée, sans « Envoyer ma commande » ni « Commande reçue ». [Capture à 320 px](</tmp/dds-p7.KvevVt/320-boutique-libelle.png>).
- `cart.js` inchangé : sur les 7 pages, le `mailto:` reprend le bon destinataire, l’objet, les 2 lignes, les quantités, le total de 51 € et le mot cadeau si choisi. Aucun envoi.
- Point 6 retesté : le premier ajout ouvre le tiroir et place le focus sur « Fermer » ; Échap rend le focus au bouton d’ajout. Le deuxième ajout confirme et actualise le compteur sans rouvrir.
- [Relevé des vérifications](</tmp/dds-p7.KvevVt/bilan.json>) — rien n’a été publié.
