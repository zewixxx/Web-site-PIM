---
name: contenu-admin
description: Modifier le contenu du site PIM depuis l'administration (textes, images, photos par domaine, masquer un bloc, publier). À utiliser dès qu'il faut changer une image/un texte déjà modifiable, restaurer une page à une date, ou publier.
---

# Contenu et administration

## Principe
- Le code d'une page garde les textes/images d'origine. Les **modifications** sont dans `data/contenu/brouillon.json` ; **« Publier »** les copie dans `publie.json`. Chaque publication archive l'ancien publié dans `data/contenu/historique/AAAAMMJJTHHMMSSZ.json` (heure UTC = heure locale − 1 h en hiver).
- **Règle unique d'une image** (`imageEffective`, `lib/contenu/images.ts`), la même partout (page, tuile, volet, Réalisations, admin) : retirée de la page (`pages[route].images[k].masquee`) > photo propre à la page (`images[k].media|src`, « exception ») > retirée partout (`pages._images.images[<adresse d'origine>].masquee`) > photo commune (`_images…media|src`) > image du code.
- Photo d'un produit pour un domaine = photo de l'image du volet de ce domaine sur la fiche, par la même règle (`produitDansDomaine`). « Produits par domaine » la pose en photo commune si l'image est propre au domaine (`imageVoletPropre`), sinon en exception (`images[k]` de la fiche, ou `domaines[<route>].media|src` pour un volet sans image modifiable). L'ancien format (photo de domaine pour un volet avec `k`) est converti à la lecture (`migrerPhotosDomaines`).

## Appeler l'API depuis le navigateur (panneau « Browser »)
1. L'utilisateur doit être connecté (ne jamais saisir son mot de passe). Naviguer vers `http://localhost:3000/admin/medias`.
2. `const csrf=document.querySelector('input[name=csrf]').value` puis `fetch('/admin/api/…',{method:'POST',headers:{'x-csrf-token':csrf,'Content-Type':'application/json'},body:JSON.stringify(…)})`.
3. Routes utiles :
   - `page` `{route, contenu}` : **remplace tout le contenu de la page** → toujours renvoyer le contenu complet (lire `brouillon.json` avant).
   - `images-partagees` `{action:'remplacer', changements:{ "<adresse d'origine>": {media|src, alt} | {masquee:true} | null }}` (`null` = retour à l'origine, accepté aussi pour un remplacement orphelin). Efface les photos propres des pages qui utilisent cette clé. `{action:'imposer', cle, sauf?}` : retire les exceptions de cette image.
   - `medias` `{action:'retirer', id}` : retire un média de tout le brouillon (chaque endroit revient à l'origine), puis efface le fichier s'il ne sert plus (publié/archives).
   - `produits-domaines` `{produit, domaine:'medical|aeronautique|automobile|automatisation|machines|nautique|electronique|transports', action:'photo'|'texte'|'presence', …}`.
   - `publier` `{}` (tout) ou `{route}` (une page, + ses images partagées **et l'état de ces images sur toutes les autres pages** : la réponse liste les pages emportées). `annuler` `{route}`. `apercu` `{action:'activer'}` (le rendu du brouillon devient visible dans ce navigateur).
4. Chemins d'images acceptés : `/img/xxx.webp` (ou `/img/creations/…`, `/img/logos/…`) existant dans `public/img/`, ou `{media:'<24 hex>'}` de la médiathèque.

## Masquer un texte / une image
`textesMasques:['t89']` et `images:{i2:{masquee:true}}` dans le contenu de la page (clés dans `manifeste.json`). Garder les textes modifiés : masquer ne les supprime pas.

## Restaurer une page « comme à HH h »
Trouver l'archive juste **avant** la première publication suivant cette heure (`ls data/contenu/historique`, `logs/admin.log`), comparer `textes`, `textesMasques`, `images`, `blocs`, et les remplacements partagés des clés d'images de la page (`manifeste.json`). Restaurer **au niveau de la page** (réglages locaux) pour ne pas toucher aux autres pages, puis vérifier le rendu.

## Après toute modification
Vérifier le rendu (draft : `fetch(url,{credentials:'same-origin'})` après `apercu activer` ; public : `curl`). Liste de ce qui attend la publication : comparer brouillon et publié (clés différentes).
**Ne publier que sur demande explicite.**
