@AGENTS.md

# Site PIM Industrie (Next.js 16, dossier `site-nextjs`)

Site vitrine en français + administration « façon WordPress » (`/admin`). Répondre en français, de façon concise.

## Règles à respecter toujours
- **Ne jamais publier (admin), commiter ni pousser sans demande explicite** de l'utilisateur. Proposer, attendre le « oui ».
- Ne jamais commiter : `public/PIM_Industrie_photos_web.zip` (36 Mo, deviendrait téléchargeable), `.env`, `data/`, `logs/`.
- Ne jamais saisir de mot de passe : l'utilisateur se connecte lui-même à `/admin` dans le panneau navigateur.
- Ne pas inventer de photos de machines ni de contenu ; utiliser les images du site / de la médiathèque ou demander.
- Ne pas parcourir tout le dépôt : lire d'abord la carte ci-dessous, puis seulement les fichiers utiles.

## Économie de jetons (protocole à suivre)
1. **Début de conversation** : lire ce fichier et `ETAT-DU-PROJET.md` (fait / reste à faire). Rien d'autre tant que la demande ne l'exige pas.
2. **Localiser avant de lire** : `Grep`/`Glob` sur un mot précis, puis `Read` d'une plage (`offset`/`limit`). Jamais un fichier entier de plus de 300 lignes (`Editeur.tsx`, `contenu.ts`, `manifeste.json`, `style.css`).
3. **Pas d'exploration générale** : si la demande ne dit pas la page ou le fichier, poser **une** question courte plutôt que balayer le dépôt. Exploration large = sous-agent `Explore`, qui ne renvoie que la conclusion.
4. **Sorties courtes** : filtrer (`head`, `grep -c`, `cut -c1-160`) ; ne jamais afficher un JSON ou un HTML entier ; préférer un test DOM/`curl | grep` à une capture d'écran (le panneau navigateur est étroit).
5. **Pas de contrôle global à chaque demande** : `audit-site`, build complet, lint global seulement avant un commit ou sur demande ; sinon vérifier uniquement ce qui a changé.
6. **Un skill avant d'improviser** : contenu → `contenu-admin`, photo → `images-site`, contrôle → `audit-site`, commit/mise en ligne → `deploiement`.
7. **Fin de tâche** : mettre à jour `ETAT-DU-PROJET.md` (2-3 lignes), proposer `/clear` ou une nouvelle conversation entre deux sujets, et rappeler qu'une conversation longue coûte plus cher.

## Carte du projet (où regarder)
| Besoin | Où |
|---|---|
| Une page publique | `app/(site)/pages/<rubrique>/<page>/page.tsx` (textes `<T k>`, images `<Img k>`, liens `<Lien k>`, blocs `<Bloc id>`) |
| Liste des champs modifiables | `lib/contenu/manifeste.json` (généré : `npm run champs`) |
| Composants `T`/`Img`/`Lien`/`Bloc` | `lib/contenu/champs.tsx` |
| Images partagées entre pages | `lib/contenu/images.ts` (clé = adresse d'origine ; page spéciale `_images`) |
| Produits × domaines | `lib/contenu/produits-domaines.ts` + `.json` (généré : `npm run domaines`), `domaines.ts` |
| Stockage brouillon / publié | `lib/server/contenu.ts`, `contenu-lecture.ts` → `data/contenu/{brouillon,publie}.json` |
| Traitement d'images | `lib/server/images.ts` (sharp) ; médiathèque `data/contenu/medias/` |
| Écrans d'admin | `app/admin/**`, `components/admin/**` (`Editeur.tsx` est énorme : lire par morceaux) |
| API d'admin | `app/admin/api/*` (page, publier, annuler, images-partagees, produits-domaines, image, media…) |
| Styles | `app/style.css` (site), `app/admin/admin.css` (admin) |
| Images du site | `public/img/` (+ variante `-800.webp`), sous-dossiers `creations/`, `logos/` |

## Commandes
- `npm run dev` (port 3000, via `preview_start` « site » de `.claude/launch.json`) · `npm run lint` · `npx tsc --noEmit -p .` · `npx next build`
- `npm run champs` après avoir ajouté un texte / une image / un lien dans une page · `npm run domaines` après un volet « Ce produit chez vous ».

## Pièges connus
- Les fichiers sont en **CRLF** dans le dossier de travail : normaliser (`split("\r\n").join("\n")`) avant un remplacement de texte par script.
- Sous Windows, écrire les scripts dans un **fichier** (pas `node -e` avec regex/backslashs). Pas de Python.
- Modifier une route d'API ou un module serveur ajouté récemment peut exiger de **redémarrer le serveur de dev**.
- Remplacer une image « partout » (`images-partagees`) **efface les photos propres aux pages** qui utilisent cette clé : revérifier ensuite.
- Git sous OneDrive : l'erreur « unable to append to .git/logs/refs/remotes/origin/main » est sans gravité ; vérifier avec `git ls-remote origin refs/heads/main`.

## Skills du projet (charger au besoin)
`contenu-admin` (brouillon, publication, API) · `images-site` (préparer et placer une photo) · `audit-site` (contrôle de tout le site) · `deploiement` (build, commit, push, mise en ligne).
