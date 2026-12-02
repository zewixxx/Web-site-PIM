---
name: deploiement
description: Vérifier, commiter, pousser et préparer la mise en ligne du site PIM (lint, typecheck, build, branche, commit, push GitHub, variables d'environnement, contrôles avant production). À utiliser uniquement quand l'utilisateur demande de commiter, pousser, déployer ou préparer la production.
---

# Commit, push et mise en ligne

**Ne jamais commiter, pousser ni publier sans demande explicite.** Poser la question à la fin du travail, puis attendre.

## Avant un commit
1. `npx tsc --noEmit -p .` · `npx eslint .` (1 avertissement connu dans `CadrageImage.tsx`) · `npx next build`.
2. `git status --short .` (depuis `site-nextjs`). **Ne jamais ajouter** : `public/PIM_Industrie_photos_web.zip`, `.env*`, `data/`, `logs/`.
3. Les modifications de **contenu** faites dans l'admin ne sont pas dans git (`data/` est ignoré) ; seul le **code** et `public/img/` le sont.

## Commit et push (dépôt : racine « Rectréation site web pim », remote `origin` = zewixxx/Web-site-PIM, branche `main`)
```
git switch -c <nom-de-branche>
git add -- . ':!public/PIM_Industrie_photos_web.zip'
git commit -m "<message en français, ce qui change et pourquoi>"   # + ligne Co-Authored-By demandée par l'environnement
git switch main && git merge --ff-only <branche> && git push origin main
git ls-remote origin refs/heads/main      # vérifier que le distant est bien au dernier commit
```
Si Git affiche `unable to append to .git/logs/refs/remotes/origin/main` : sans gravité (OneDrive), le push est passé ; contrôler avec `ls-remote`.
Le dossier de travail contient aussi `maquette…`, `maintenance/` et des `.docx` qui ne sont pas à commiter avec ce travail : les laisser.

## Production (OVH / nginx + Node en `standalone`)
- `npm run build` puis `npm start` (`node .next/standalone/server.js`) ; `postbuild` copie `public/` et `.next/static`.
- `.env` (voir `.env.example`) : `SITE_URL`, `CONTACT_MODE=smtp`, `CONTACT_TO/FROM`, `SMTP_*`, `CONTACT_HOTES`, `ADMIN_USER`, `ADMIN_PASSWORD_HASH` (`npm run admin:mot-de-passe`), `ADMIN_HOTES`, `DATA_DIR`.
- À faire / vérifier avant mise en ligne : retirer `Disallow: /admin` de `public/robots.txt` (il révèle l'adresse) ; limiter `/admin` (IP du bureau via nginx, ou double authentification) ; sortir le `.zip` de `public/` ; tester le formulaire de contact en mode réel ; copier ou recréer `data/` côté serveur (le contenu publié n'est pas dans git).
