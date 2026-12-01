# PIM Industrie — site Next.js

Site vitrine de PIM Industrie en **Next.js 16 (App Router) + TypeScript strict**, sortie `standalone`, avec :

- 49 pages publiques pré-générées ;
- un formulaire de contact sécurisé (jeton signé, puzzle anti-robot, limites de débit, envoi SMTP) ;
- une **administration interne** (`/admin`) pour modifier les textes, les images, le titre et la description Google de
  chaque page, l'ordre et l'affichage des blocs, avec brouillon, publication et retour à une version précédente.

Le site tourne sur un **serveur Node** (VPS) : l'administration et le formulaire ne fonctionnent pas en export statique.

## Prérequis

- **Node.js 20.9 ou plus récent** (Node 22 LTS conseillé) et npm.
- Pour l'envoi réel des messages : une boîte e-mail SMTP (par ex. `no-reply@pim-industrie.com` chez OVH).

## Installation et lancement en local

```bash
npm install
cp .env.example .env          # puis remplir les valeurs (voir plus bas)
npm run dev                   # développement : http://localhost:3000
```

Pour tester le formulaire **sans envoyer d'e-mail**, mettre dans `.env` :

```
CONTACT_MODE=fichier
CONTACT_HOTES=localhost:3000
SITE_URL=http://localhost:3000
```

Les messages sont alors écrits en `.eml` dans `data/boite-test/` (le puzzle affiche le badge « Aperçu local »).

## Contrôles et build de production

```bash
npm run typecheck             # tsc --noEmit (TypeScript strict)
npm run lint                  # ESLint (règles Next.js + TypeScript)
npm run build                 # build « standalone » ; copie automatique de public/ et .next/static
npm start                     # = node .next/standalone/server.js (port 3000 par défaut)
```

> `next start` ne s'utilise pas avec la sortie `standalone` : `npm start` lance directement `server.js`.
> Les variables du fichier `.env` sont lues au **build** ; au **lancement** elles doivent être fournies par pm2
> (`--env-file`) ou systemd (`EnvironmentFile`), comme montré plus bas.

## Arborescence

```
app/
  layout.tsx                  gabarit racine : <html lang="fr">, polices, icônes, couleur du navigateur
  style.css                   feuille de style unique du site
  sitemap.ts                  /sitemap.xml : pages indexables + date de dernière publication de chaque page
  not-found.tsx               page 404
  (site)/                     pages publiques (gabarit avec pied de page et comportements)
    page.tsx                  accueil (/)
    pages/<rubrique>/<page>/page.tsx   une route par page (49 pages)
  admin/                      administration : connexion, liste des pages, éditeur, routes d'écriture (api/)
  media/[fichier]/route.ts    images envoyées depuis l'administration, servies uniquement une fois publiées
  contact-envoi.php/route.ts  API du formulaire, adresse conservée de l'ancien site (GET ?jeton=1, GET/POST ?captcha=1, POST)
components/
  Header.tsx, Footer.tsx      en-tête (onglet actif par page) et pied de page communs
  JsonLd.tsx                  données structurées schema.org
  SiteBehaviors.tsx           « use client » : menu, onglets, filtres, formulaire… branchés après le rendu
  admin/                      interface d'administration (barre, éditeur, publication)
lib/
  client/                     scripts du navigateur (menu, formulaire, puzzle, filtres, onglets, modes, parc machines)
  contenu/                    champs modifiables des pages (<T>, <Img>, <Bloc>), SEO modifiable, manifeste généré
  server/                     config, sécurité (HMAC, IP, origine), sessions admin, contenu, médias, stockage, journal,
                              captcha (sharp), validation (zod), e-mail (nodemailer)
  redirections.ts             anciennes adresses : règles 301 (redirection) / 410 (disparu) / 403 (interdit)
proxy.ts                      applique ces règles avant chaque requête
next.config.ts                standalone, en-têtes de sécurité et de cache
scripts/                      champs.mjs (régénère le manifeste des champs), admin-mot-de-passe.mjs (empreinte du mot de passe)
private/captcha-images/       photos de l'atelier pour le puzzle (jamais servies au public)
public/                       img/, favicon.ico, robots.txt
.env.example                  modèle des variables d'environnement
```

Dossiers créés au premier lancement (jamais publiés, ignorés par git) : `data/` (clé secrète, limites, jetons
et laissez-passer utilisés, puzzles en cours, messages de test, **contenu modifié depuis l'administration** dans
`data/contenu/`) et `logs/` (journaux `contact.log` et `admin.log`, 512 Ko max + 1 archive chacun).

## Variables d'environnement (`.env`)

| Variable | Rôle | Valeur par défaut |
|---|---|---|
| `SITE_URL` | adresse publique ; cible des redirections 301 | `https://www.pim-industrie.com` |
| `CONTACT_MODE` | `smtp` (envoi réel) ou `fichier` (`.eml` dans `data/boite-test`, aucun envoi) | `smtp` |
| `CONTACT_TO` | destinataire des demandes | `info@pim-industrie.fr` |
| `CONTACT_FROM` | expéditeur fixe (jamais l'adresse du visiteur) | `no-reply@pim-industrie.com` |
| `CONTACT_FROM_NAME` | nom affiché de l'expéditeur | `Site web PIM Industrie` |
| `CONTACT_HOTES` | domaines autorisés dans `Origin` / `Referer` (virgules) | `www.pim-industrie.com,pim-industrie.com` |
| `CONTACT_SECRET` | clé de signature HMAC (≥ 32 caractères ; `openssl rand -hex 32`) | vide = clé générée dans `data/cle-secrete.key` |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` | serveur SMTP (OVH : `ssl0.ovh.net`, `465`, `true`) | — / `465` / `true` si port 465 |
| `SMTP_USER` / `SMTP_PASS` | identifiants de la boîte d'envoi | — |
| `DATA_DIR` / `LOG_DIR` | dossiers des données et du journal (relatifs au dossier du projet) | `data` / `logs` |
| `CAPTCHA_IMAGES_DIR` | photos du puzzle | `private/captcha-images` |
| `CAPTCHA_DUREE_DEFI` | validité d'une image du puzzle, en secondes (60 à 900) | `300` |
| `ADMIN_USER` | identifiant du compte administrateur (un seul compte) | `admin` |
| `ADMIN_PASSWORD_HASH` | empreinte scrypt du mot de passe (`npm run admin:mot-de-passe`) ; **vide = `/admin` répond 404** | vide |
| `ADMIN_SESSION_HEURES` | durée maximale d'une session, en heures (1 à 72) | `12` |
| `ADMIN_HOTES` | domaines autorisés comme origine des actions de l'administration | valeur de `CONTACT_HOTES` |
| `HOSTNAME` / `PORT` | adresse d'écoute de Node | `127.0.0.1` / `3000` |

Les seuils anti-spam (4 s minimum avant envoi, jeton valable 2 h, 3 envois / 10 min et 10 / jour par IP,
100 / jour au total, 3 liens max, 64 Ko max, puzzle : ± 6, 5 essais, laissez-passer 15 min, 30 images / 10 min,
40 vérifications / 10 min) et ceux de l'administration (5 échecs de connexion / 15 min par IP, 40 / heure au total,
session fermée après 2 h d'inactivité, 20 versions conservées, image de 8 Mo max) sont dans `lib/server/config.ts`.

## Administration (`/admin`)

**Activer.** Fabriquer l'empreinte du mot de passe, puis la coller dans `.env` :

```bash
npm run admin:mot-de-passe          # demande le mot de passe (12 caractères minimum) et affiche la ligne ADMIN_PASSWORD_HASH=…
```

Redémarrer le site. `/admin` affiche la page de connexion (aucun lien depuis le site public, `noindex`, absente du sitemap).

**Utiliser.** Après connexion, la liste présente toutes les pages. Pour chacune : titre et description Google, textes,
images (remplacement + texte alternatif), ordre des blocs et affichage/masquage. Les modifications restent en **brouillon**
(aperçu avec le bouton « Ordinateur / Mobile ») jusqu'à « Publier le site » : les pages concernées sont alors régénérées.
Chaque publication archive la version précédente ; « Versions précédentes » permet de la recharger dans le brouillon.
Les images envoyées sont relues et converties en WebP (le vrai format est vérifié, pas le nom du fichier) et ne sont
publiques qu'une fois publiées.

**Sécurité.** Cookie de session `HttpOnly`, `SameSite=Strict`, `Secure` en HTTPS, signé, lié à une session côté serveur
(révoquée à la déconnexion, durée limitée) ; jeton CSRF sur chaque écriture ; contrôle de l'origine ; blocage après
5 échecs par adresse IP (adresse jamais stockée en clair) ; mot de passe stocké sous forme d'empreinte scrypt ;
`data/contenu/` et `logs/admin.log` (connexions, échecs, enregistrements, publications) ne sont jamais servis.

**Ajouter ou modifier une page dans le code.** Après avoir changé un texte ou ajouté un bloc dans un fichier
`page.tsx`, lancer `npm run champs` : le script marque les textes et images modifiables et régénère
`lib/contenu/manifeste.json`. Les textes d'origine restent dans le code ; seules les différences saisies dans
l'administration sont enregistrées dans `data/contenu/`.

## Formulaire de contact : ce qui est vérifié (dans cet ordre)

1. taille de la requête (64 Ko max, aucun fichier) ; 2. origine (`Origin`/`Referer` dans `CONTACT_HOTES`, `Sec-Fetch-Site`) ;
3. liste blanche des champs ; 4. pièces jointes refusées ; 5. pot de miel `website` (faux succès) ;
6. jeton signé HMAC + cookie lié (`__Host-pim_cf` en HTTPS, HttpOnly, SameSite=Strict) ; 7. délai 4 s – 2 h ;
8. limites de débit par IP (empreinte HMAC, jamais l'IP en clair) et globale ; 9. laissez-passer du puzzle (signé, 15 min) ;
10. champs (zod) : nom, société, e-mail, **téléphone obligatoire**, type de projet, message (liens, balises) ;
11. laissez-passer à usage unique ; 12. jeton à usage unique ; 13. e-mail texte (From fixe, Reply-To = visiteur,
aucun CR/LF possible dans les en-têtes) ; 14. envoi SMTP ou fichier ; 15. comptage des envois.
Sans JavaScript, le formulaire reste utilisable : réponse 303 vers `/pages/contact/contact-merci` ou `contact-erreur`.

Le puzzle : image fabriquée par le serveur avec **sharp** (la position de la pièce ne quitte jamais le serveur),
tolérance ± 6, 5 essais par image, contrôle du geste (durée, régularité, position finale), laissez-passer signé à usage unique.

**Stockage** : fichiers JSON dans `data/`, écrits de façon atomique, verrou en mémoire. Il faut donc **un seul processus
Node** (pm2 en mode `fork`, 1 instance — pas de mode `cluster`). Pour plusieurs instances, il faudrait remplacer
`lib/server/store.ts` par une base partagée (Redis…).

## Mise en ligne sur un VPS OVH (Debian / Ubuntu)

### 1. Système et pare-feu

```bash
sudo apt update && sudo apt full-upgrade -y
sudo apt install -y nginx certbot python3-certbot-nginx ufw fail2ban unattended-upgrades git
# Node.js 22 LTS (dépôt NodeSource)
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs
# utilisateur dédié, sans droits d'administration
sudo adduser --system --group --home /var/www/pim-site pim

sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable

sudo dpkg-reconfigure -plow unattended-upgrades     # mises à jour de sécurité automatiques
```

### 2. Fail2ban (`/etc/fail2ban/jail.local`)

```ini
[DEFAULT]
bantime = 1h
findtime = 10m
maxretry = 5

[sshd]
enabled = true

[nginx-botsearch]
enabled = true
logpath = /var/log/nginx/access.log

[recidive]
enabled = true
```

`sudo systemctl enable --now fail2ban`

### 3. Application

```bash
sudo -u pim -s
cd /var/www/pim-site
# copier ici le contenu du dossier site-nextjs (sans node_modules ni .next)
cp .env.example .env && nano .env            # CONTACT_MODE=smtp, SMTP_*, CONTACT_SECRET…
chmod 600 .env
npm ci
npm run admin:mot-de-passe                   # copier la ligne ADMIN_PASSWORD_HASH=… dans .env
npm run build
```

### 4a. Lancement avec pm2

```bash
sudo npm install -g pm2
sudo -u pim pm2 start .next/standalone/server.js --name pim-site --node-args="--env-file=.env"
sudo -u pim pm2 save
sudo pm2 startup systemd -u pim --hp /var/www/pim-site    # relance au démarrage du serveur
```

Mise à jour : `npm ci && npm run build && pm2 restart pim-site`.

### 4b. … ou avec systemd (`/etc/systemd/system/pim-site.service`)

```ini
[Unit]
Description=Site PIM Industrie (Next.js)
After=network.target

[Service]
User=pim
WorkingDirectory=/var/www/pim-site
EnvironmentFile=/var/www/pim-site/.env
ExecStart=/usr/bin/node .next/standalone/server.js
Restart=always
NoNewPrivileges=true
ProtectSystem=full
PrivateTmp=true

[Install]
WantedBy=multi-user.target
```

`sudo systemctl daemon-reload && sudo systemctl enable --now pim-site`

### 5. nginx (`/etc/nginx/sites-available/pim-site`)

nginx redirige tout vers **https://www.pim-industrie.com** et transmet le reste à Node, qui n'écoute que sur
`127.0.0.1`. L'administration envoie ses images vers `/admin/api/image` : sans le bloc `location` dédié ci-dessous,
la limite de 128 Ko refuserait toute image.

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name pim-industrie.com www.pim-industrie.com;
    location /.well-known/acme-challenge/ { root /var/www/html; }
    location / { return 301 https://www.pim-industrie.com$request_uri; }
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name pim-industrie.com;
    ssl_certificate     /etc/letsencrypt/live/www.pim-industrie.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/www.pim-industrie.com/privkey.pem;
    return 301 https://www.pim-industrie.com$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name www.pim-industrie.com;
    ssl_certificate     /etc/letsencrypt/live/www.pim-industrie.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/www.pim-industrie.com/privkey.pem;

    server_tokens off;
    client_max_body_size 128k;      # le formulaire refuse de toute façon au-delà de 64 Ko
    gzip on;
    gzip_types text/css application/javascript application/json image/svg+xml text/xml application/xml text/plain;

    location ~ ^/admin/api/(image|media|services)$ {   # envoi d'images depuis l'administration (8 Mo max, vérifiés par l'application)
        client_max_body_size 9m;
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Connection "";
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;          # adresse utilisée pour les limites anti-spam
        proxy_set_header X-Forwarded-For $remote_addr;    # écrase la valeur envoyée par le visiteur
        proxy_set_header X-Forwarded-Proto $scheme;       # active le cookie __Host- et Secure
        proxy_set_header Connection "";
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/pim-site /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
# premier certificat (avant d'activer les blocs 443, ou avec --nginx qui les complète) :
sudo certbot certonly --webroot -w /var/www/html -d www.pim-industrie.com -d pim-industrie.com
sudo nginx -t && sudo systemctl reload nginx
sudo certbot renew --dry-run                         # renouvellement automatique (timer systemd)
```

### 6. E-mail

- Créer la boîte `no-reply@pim-industrie.com` (ou utiliser une boîte existante autorisée à envoyer avec cette adresse).
- Vérifier SPF / DKIM du domaine `pim-industrie.com` (zone DNS OVH) pour que les messages ne tombent pas en spam.
- Test : `CONTACT_MODE=smtp`, redémarrer, envoyer un message depuis `/pages/contact/contact`, consulter `logs/contact.log`.

### 7. Sauvegarde

À sauvegarder : `.env` et **`data/`** (en particulier `data/contenu/` : textes, images et historique des publications
faits depuis l'administration ; la clé `cle-secrete.key` si `CONTACT_SECRET` est vide). Le reste se reconstruit
(`npm ci && npm run build`). Ne jamais supprimer `data/contenu/` : le site reviendrait à son contenu d'origine.

## Évolutions prévues (description seulement, rien n'est codé)

- **Comptes clients** : un groupe de routes dédié (par ex. `app/(compte)/…` pour l'espace client et `app/api/…`
  pour ses API), des sessions sur le modèle de `lib/server/admin.ts`, une base de données (PostgreSQL) remplaçant le
  stockage JSON de `lib/server/store.ts`, un lien « Mon compte » dans `components/Header.tsx`.
  Les pages actuelles, statiques, ne changent pas.
- **Versions anglaise et allemande** : les textes sont déjà isolés et modifiables par page (`lib/contenu/`) ; il
  faudra ajouter une dimension « langue » au contenu enregistré et aux routes.
- **Chatbot** : un composant client chargé dans `components/FinDeSite.tsx` (à côté de `SiteBehaviors`), qui dialogue avec une
  route serveur dédiée (`app/api/chat/route.ts`) ; la clé du service d'IA reste dans `.env` côté serveur, avec les
  mêmes protections que le formulaire (origine, limites de débit, taille des messages).

## Points d'attention

- Adresses **sans `.html`** : les anciennes adresses `.html` redirigent en 301 vers la nouvelle route (voir
  `lib/redirections.ts`) ; URL canoniques, `og:url`, hreflang, JSON-LD et `sitemap.xml` utilisent les nouvelles adresses.
  Les anciens scripts `.php` répondent 410 (sauf `/contact-envoi.php`, le formulaire) ; `/admin` est l'administration.
- `/sitemap.xml` est généré : il liste les pages dont la balise robots est `index` (les pages légales et de
  confirmation du formulaire n'y sont pas), avec la date de leur dernière publication.
- Il n'y a pas de page `pages/systeme/404` : la page 404 est `app/not-found.tsx` (Next.js ajoute `noindex`).
- Aucune Content-Security-Policy n'est définie pour les pages (l'API du formulaire a la sienne).
- Les pages sont générées au **build** avec le contenu publié à ce moment-là, puis régénérées à chaque publication.
  Après un nouveau build, le contenu de `data/contenu/publie.json` est repris tel quel.
- Pages HTML : en-tête `Cache-Control` imposé par Next.js (`s-maxage`), sans effet sur le cache des navigateurs.
- Sous Windows, `sharp` et ses bibliothèques natives sont embarquées dans le build autonome (`next.config.ts`,
  `outputFileTracingIncludes`) ; sur le VPS Linux, `npm ci` installe la version adaptée.
