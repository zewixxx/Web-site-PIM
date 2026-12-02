---
name: images-site
description: Préparer et placer une photo sur le site PIM (fond blanc, format 16:10, recadrage, retouche légère, variante -800) et choisir quelle image va avec quel texte. À utiliser quand l'utilisateur fournit une photo ou veut changer/adapter une image.
---

# Images du site

## Règles de choix
- L'image doit **montrer ce que dit le texte** (une machine-outil pour la page Machines-outils, pas un accessoire ni un objet de luxe pour une plaque constructeur). Vérifier visuellement (planche-contact avec `sharp`) avant de proposer.
- Préférer les photos **de l'atelier PIM** (fournies par l'utilisateur ou déjà dans `public/img` / médiathèque). Ne pas utiliser d'images générées par IA présentées comme des photos d'atelier. Ne pas télécharger depuis Internet sans accord explicite (droits).
- Si aucune photo ne convient : le dire et proposer (photo de l'utilisateur / photo libre de droits à valider), plutôt qu'un substitut approximatif.

## Formats
- Cartes du parc machines : cadre **16:10** forcé par `.parc img` ; générer **1600×1000** (+ `-800.webp` 800×500).
- Bandeaux de pages domaine / fiches : 16:9, environ 1600×900.
- Toujours fournir `nom.webp` **et** `nom-800.webp` dans `public/img/` ; `srcSet="…-800.webp 800w, …webp 1600w"`.

## Fond blanc, machine entière
Script : `.claude/skills/images-site/fond-blanc.cjs` (`node fond-blanc.cjs <racine du projet> <entrée> <sortie.webp> [largeur hauteur marge]`). Place la photo centrée sur un canevas blanc avec bords fondus. Pour une photo portrait, la machine occupe ~94 % de la hauteur.
Retouche d'un détail gênant (papier collé, balai) : recouvrir par une zone voisine copiée avec masque flouté et gain de luminosité ajusté ; vérifier sur un zoom.

## Placer l'image
- Image **d'origine du code** : changer `src`/`width`/`height`/`alt` dans `page.tsx`, puis `npm run champs`.
- Image **modifiable depuis l'admin** : voir le skill `contenu-admin` (remplacement partagé ou réglage de page).
- Photo d'un produit pour un domaine : API `produits-domaines`.
Penser au texte alternatif en français, descriptif, sans « image de ».
