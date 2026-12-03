# REPRISE après redémarrage (écrit le 02/12/2026 ~20 h)

**Pour l'orchestrateur : lis ce fichier en entier à la reprise, puis fais un point à Julien en 5 lignes.**

## Où on en est

- Refonte multipage du site Le Domaine des Sens (huile d'olive, Eygalières), base = version E immersive.
- **Version MONTRABLE en ligne** : https://domaine-des-sens.parallel-monitor-bridge.workers.dev/e/ (6 pages : accueil, domaine, cultures, boutique non connectée, venir, mentions légales). Vérifiée en ligne le 02/12.
- domaine-des-sens.everbase.fr = ANCIENNE version (zone Cloudflare chez Robin, pas dans le compte de Julien — cf. `reports/DEPLOIEMENT.md`).
- Verdict Qwen : MONTRABLE (`reports/qwen-verdict-final.md`). Intro logo d'origine (arbre qui pousse) à vitesse ×2 = 2,7 s, skippable, à chaque chargement. Scroll trackpad/tactile/clavier corrigé (inertie macOS) et vérifié par l'orchestrateur (`scripts/trackpad-check.cjs`).
- Tout est commité + poussé : repo **TDL-133/domaine-des-sens**, branche **e-v2** (fork ; upstream = Robs-glht/domaine-des-sens en lecture).

## DÉCISION EN ATTENTE DE JULIEN (ne rien lancer sans son GO)

**GO pour P0 + P1 du plan Sol `reports/sol-plan-priorites.md`** :
- P0 : sortir du diaporama → défilement naturel 4 sections (Eygalières + huile visible d'emblée / olive+configurateur / domaine court : 1 photo + 2020 + nov. 2023 / contact et accès) ; commande par e-mail affichée clairement (PAS de page Commande factice).
- P1 : bonnes idées de Robin (ajouts sans ouvrir le panier + « Voir le panier », ordre 25→50→2 L avec 50 cl présélectionné, cadres cohérents, « Contact et accès ») ; photos gourmandes à demander au client (filet d'huile, macro olives, bouteilles détourées — `inventory/photos-manquantes.md`).
- P2 : arbre à la place de « DDS », noirs (`.s-cult` encore sur --black-pure, `public/e/index.html:194`).
- Exécution prévue : Kimi front = accueil ; Qwen = pages intérieures ; DeepSeek = contrôles ; Sol = vérif finale. Écart volontaire à la SPEC à acter dans `design/SPEC-E-V2.md` au moment du GO.

## Surfaces cmux (numéros à REVÉRIFIER après reboot : `cmux tree`)

Workspace : domaine-des-sens (était workspace:1000000005). Orchestrateur = Kimi K3.1 Pro (cette session, était surface:1000000043).
| Lane | Modèle | UUID surface (avant reboot) | Rôle |
|---|---|---|---|
| S44 | Qwen4-Max | 19895a0a-7d0d-424f-839b-e5e2ea9190e0 | exécutant pages intérieures + revues |
| S45 | DeepSeek (`deepseek-flash`) | ad3239d3-877c-414c-9c39-ea1944bfdd67 | mécanique, contrôles scriptés |
| S46 | Kimi K3.1 Pro | 7f19e291-b90c-4f00-9924-4eb5b1f2df4c | front accueil |
| S47 | GPT-6.2 Sol | 217f4072-6d2a-47ed-8e04-a3e27f1164a0 | validation, plans |
- Qwen : ancienne clé `qwen-token-plan` en 429 ; clé Individual OK via `/model qwen-token-plan-individual/qwen4-max`.
- Relance lanes si mortes : `cmux_start_pi` avec les mêmes modèles, cwd repo, briefs dans `briefs/` ; envoi par `cmux send --surface <UUID> "<msg>"` + `cmux send-key Enter` + VÉRIFIER prise en charge (capture, tokens).
- Watchdog : `WATCHDOG_DIR=dds-e-v2 WATCHDOG_ORCH=surface:<ORCH> nohup bash ~/.pi/agent/watchdog_v2.sh "surface:<N>:pane:<P>:<chemin_livrable>:<NOM>" [...] &` (sentinelle = livrable final du chantier).
- Flotte générale après reboot : `python3 ~/.pi/agent/fleet/restore_simple.py --dry-run` puis sans (PAS restore_fleet.sh).

## Commandes utiles

- Démo locale : `python3 -m http.server 4173 -d public` → http://127.0.0.1:4173/e/ (ouvrir avec Brave).
- Tests : `bash scripts/check-pages.sh` ; `cd tests/e && node --test cart.test.cjs static.test.cjs` ; `E_TEST_OUTPUT=/tmp/dds-e-v2 node integration.cjs` (Chrome requis).
- Trackpad (vérif orchestrateur) : `node scripts/trackpad-check.cjs` (serveur 4173 requis ; attend : rafale 1 → Le domaine, rafale 2 → L'histoire).
- Déploiement : `npx wrangler deploy` (OAuth julien.lopato@gmail.com déjà connecté). Ne touche PAS everbase.fr (zone chez Robin).
- Captures /tmp/dds-e-v2 : effacées au reboot, regénérables par integration.cjs.

## Références

- Plan du chantier : `PLAN-E-V2.md` · Plan priorisé : `reports/sol-plan-priorites.md` · Avis Robin : `reports/sol-avis-retours.md` · Audit Estoublon : `reports/estoublon-audit.md` · Direction luxe : `design/PASSE-LUXE.md` · SPEC : `design/SPEC-E-V2.md`.
- Client : photos (`inventory/photos-manquantes.md`), infos légales (SIRET…), CGV plus tard, confirmer prix/dates récolte et e-mail (contact@ vs l.demontalier@).
- Règles : shop NON connecté (mailto), aucun déploiement prod ni DNS sans GO, contenu jamais inventé, commits sur e-v2 + push.
