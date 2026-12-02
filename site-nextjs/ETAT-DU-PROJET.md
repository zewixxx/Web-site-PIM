# État du projet (à mettre à jour en fin de tâche)

Dernière mise à jour : 2026-12-02. Dernier commit sur `main` : `f5bee65`.

## Fait
- Site public complet (42 pages), administration refaite (navigation, éditeur visuel, médiathèque, images partagées, « Produits par domaine », outil « Ajuster l'image »).
- Cohérence texte/image auditée ; contrôle automatique des pages sans défaut (débordement, images cassées, doublons).
- Photos d'atelier placées : Teca-Print TPE 151, Swissqprint, presse de découpe (Machines-outils), fond blanc.
- Page À propos remise **à l'identique de 8 h le 2026-12-02** (citations visibles, note interne visible) sur demande de l'utilisateur.
- Typographie française (espaces insécables) ; citations masquées sans cadre vide.

## Reste à faire
- **Photos à obtenir de l'utilisateur** : vernisseuse Robert Bürkle, testeur électrique, poste de création graphique, **vraie plaque constructeur** (l'ovale chromé actuel ressemble à une pièce de luxe), photos propres à chaque domaine pour les volets « Ce produit chez vous » (~35 volets répètent les mêmes images). Version pleine taille de la photo Swissqprint (800 px actuellement).
- **Textes à décider** : reformuler la phrase « le clavier qui la pilote, protégé de l'huile et de la poussière » (page Machines-outils) ; libellés « Domaine » → « Secteur d'activité » proposés, **non appliqués** ; témoignages de À propos non validés par les personnes.
- **Avant la production** : retirer `Disallow: /admin` de `public/robots.txt` ; limiter `/admin` (IP/double authentification) ; sortir `public/PIM_Industrie_photos_web.zip` ; tester le formulaire de contact en mode SMTP réel ; configurer `.env`.
- Vidéo YouTube « Les moyens d'impression » : extraction bloquée (yt-dlp refusé) ; passer par le fichier d'origine fourni par l'utilisateur.

## Décisions et préférences de l'utilisateur
- Ne publie / commite / pousse qu'après un « oui » explicite ; commits sur une branche puis fusion `--ff-only` dans `main`.
- Veut des photos **réelles de l'atelier** (pas de logos ni de pictogrammes pour les machines, pas d'images IA comme photos d'atelier).
- Veut des réponses courtes en français et un usage minimal de jetons.

## Pièges rencontrés
Voir « Pièges connus » dans `CLAUDE.md`. Remplacer une image partagée efface les photos propres aux pages (vérifier `Création graphique` de Prestations, `À propos`).
