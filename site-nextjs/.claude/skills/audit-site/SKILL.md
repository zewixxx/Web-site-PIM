---
name: audit-site
description: Contrôler automatiquement tout le site PIM (pages en 404, images cassées, débordements mobile, doublons d'images dans une grille, textes coupés, sections vides) et relever le texte voisin de chaque image pour vérifier la cohérence texte/image. À utiliser avant une mise en ligne ou après un lot de modifications.
---

# Audit du site

Le serveur de dev doit tourner sur `http://localhost:3000` (`preview_start` « site »).

## 1. Pages, images et liens (rapide, Node)
`node .claude/skills/audit-site/crawl.mjs lib/contenu/manifeste.json` : visite les 49 pages, vérifie le statut, chaque `<img>` (src/srcset), les préchargements et les liens internes. Attendu : « aucun problème ».

## 2. Contrôle d'affichage (navigateur, 3 largeurs)
Coller le contenu de `qa-navigateur.js` dans l'outil JavaScript du panneau navigateur (onglet sur `localhost:3000`), puis lire `window.__qa.res` quand `window.__qa.done` est vrai (42 pages × 375/768/1280 px ≈ 5 min ; interroger par tranches de 40 s). Détecte : débordement horizontal, titre principal ≠ 1, image cassée, absence d'`alt`, **doublon d'image dans une même grille**, texte coupé, section vide. Les citations masquées (`.quote-card`) sont un faux positif connu.
Pour contrôler le **brouillon** : appeler d'abord `POST /admin/api/apercu {action:'activer'}` (voir `contenu-admin`).

## 3. Cohérence texte / image
`node .claude/skills/audit-site/audit-img-texte.cjs <racine projet> <dossier de sortie>` écrit `audit.txt` (une ligne par image : texte avant/après, fichier affiché) et des planches PNG étiquetées A01… à regarder avec l'outil Read. Juger : l'image illustre-t-elle ce que dit le texte ? (voir règles dans `images-site`).

## 4. Textes oubliés
Chercher dans le texte rendu : `à prendre`, `à faire relire`, `viendront compléter`, `Photo à venir`, `[Prénom]`, `lorem`, `TODO`.

Rendre compte en listant : défauts corrigés, défauts restants, et ce qui dépend de nouvelles photos/textes de l'utilisateur.
