# Rapport Qwen — menu Contact → /e/contact/ (point 5 Julien)

**Fait** :
- **Menu renommé sur TOUTES les pages** (5 intérieures + landing + contact) : « Venir » → **« Contact »** pointant vers **`/e/contact/`**. Le lien de **pied « Venir » → `/e/venir/` est conservé** (colonne Découvrir) ; l'accès adresse/itinéraire reste aussi via les sections contact de la landing.
- **Page `/e/contact/` vérifiée et formulaire rendu fonctionnel en mailto** : l'ancien bouton « Envoyer » était **désactivé** (`method=post`, aucun envoi). Remplacé par **« Ouvrir dans ma messagerie »** (activé) : le submit construit un `mailto:contact@ledomainedessens.fr` avec **sujet (Objet) + corps préremplis** (message, nom, e-mail) et l'ouvre via le lien direct ; statut honnête « rien n'est envoyé depuis le site, vous gardez la main sur l'envoi ». Champs Nom/E-mail/Objet/Message, **1 colonne à 320 px**, lien mailto direct conservé.
- `/e/venir/` (retravaillé par ailleurs : h1 « Venir au domaine », section `#ecrire-au-domaine`, adresse + itinéraire) **reste fonctionnel** et accessible par le pied.

**Vérifications** : formulaire **visible au clic sur Contact** (desktop + 320 px), mailto prérempli fonctionnel (sujet/corps capturés), `/e/venir/` toujours fonctionnel, reduced-motion statique, anciens liens `/e/venir/` du pied opérationnels.

**Tests : 85/85 unitaires + 23/23 intégration** (`contact-menu` : clic menu → formulaire + mailto ; `footers-ecrire` et `accueil-header-fin` adaptés au point 5 ; nav Contact partout, Venir au pied). Captures `contact-formulaire.png` + `contact-320.png` dans `/tmp/dds-e-v2/`, vérifiées à l'œil.

**Notes** : `index.html` touché uniquement pour le rename du lien de nav (autorisation Julien « toutes les pages »). Quelques tests d'autres lanes attendant l'ancien état (bouton désactivé, nav « Venir ») ont été adaptés au point 5. Commit `e-v2` poussé. Sol vérifie puis publication.
