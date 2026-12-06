# P4b — Correctif validé en navigateur sur les fichiers du commit `05beb46`
- Chrome bureau (1440 px) et mobile émulé (320/390 px) : Olive, Vigne et Amande glissent sans saut ; 77 positions distinctes entre 5 et 95 % du trajet à chacun des 9 clics.
- Les arrêts se réactivent après ≈ 1,2 s ; illustration et texte restent visibles. Un second clic en cours de trajet change bien la destination. En mouvements réduits, l’arrivée est immédiate.
- Le serveur `127.0.0.1:4173` a refusé la connexion : Chrome a chargé les fichiers du dépôt directement à cette adresse via Playwright. Le serveur lui-même n’a pas été validé.
- [Mesures image par image et captures](</tmp/dds-p4b.WjBCYN/>) — site non modifié, rien de publié.
