# Revue de sécurité — 2026-12-04

Relecture ciblée de l'administration (`app/admin/api/*`, `lib/server/*`), du formulaire de contact, du stockage
brouillon/publié et du rendu public. Le socle est déjà solide (audit du 2026-12-02) : chaque route d'écriture passe par
`gardeEcriture` (origine + session serveur + jeton CSRF), mots de passe en scrypt, blocage après 5 échecs, cookies
`__Host-` HttpOnly SameSite=Strict, images ré-encodées par sharp (format lu dans le fichier, 40 Mpx max), noms de
fichiers validés par expressions régulières (pas de traversée), liens filtrés (`lienValide`), JSON-LD échappé,
en-têtes mail sans CR/LF, jeton anti-rejeu + captcha + limites sur le contact.

## Corrigé dans cette revue

| Gravité | Point | Correction |
|---|---|---|
| Moyenne | Une fiche retirée du site restait visible pour qui posait **n'importe quel** cookie `__prerender_bypass` (le proxy ne testait que sa présence). | `proxy.ts` : l'aperçu exige en plus un cookie d'administration dont la signature HMAC est vérifiée. |
| Moyenne | `public/img.zip` (12 Mo) n'était ni suivi ni ignoré par git : il aurait pu être commité et serait téléchargeable en ligne. | `.gitignore` : `public/*.zip` ; `lib/redirections.ts` : archives et documents bureautiques (`zip, rar, 7z, tar, gz, doc(x), xls(x)`) renvoient 403, règle insensible à la casse. |
| Faible | Corps de requête sans `Content-Length` (envoi « chunked ») lu sans limite sur `/admin/api/connexion`, `/api/vue` et `lireJson` (dont l'action « quitter » de l'aperçu, accessible sans session). | Longueur annoncée désormais obligatoire et bornée. |
| Faible | Statistiques : un site d'origine nommé `constructor` contournait la limite de 60 origines et écrivait une valeur corrompue (`in` voit les propriétés héritées). | `lib/server/stats.ts` : `Object.hasOwn`. |
| Info | Directive eslint inutile (`components/admin/CadrageImage.tsx`). | Retirée. |

## Reste à traiter (non corrigé, à décider)

| Gravité | Point | Piste |
|---|---|---|
| Faible | `lib/server/store.ts` : si un fichier d'état (`admin-limites`, `admin-sessions`…) est illisible (verrou OneDrive/antivirus, JSON abîmé), il est relu comme vide puis réécrit : compteurs d'échecs remis à zéro, sessions fermées. | Comme `lireContenu`, réessayer sur EBUSY/EPERM et ne pas réécrire un état illisible. |
| Faible | Routes d'admin authentifiées (`image`, `media`, `services`) : `formData()` lit tout le corps avant contrôle si `Content-Length` est absent. Réservé à l'administrateur connecté. | Fixer `client_max_body_size` côté nginx (ex. 10 Mo) ; il borne aussi le reste. |
| Faible | `archiver()` : trois publications dans la même seconde peuvent écraser une archive de l'historique. | Suffixe aléatoire ou boucle jusqu'à un nom libre. |
| Faible | `purger` (médiathèque) : une image tout juste envoyée mais pas encore enregistrée dans une page est considérée comme inutilisée et supprimée. | Ignorer les médias de moins de 1 h. |
| Info | Le proxy vérifie la signature du cookie d'admin mais pas que la session est encore ouverte ; la page vérifie ensuite le mode brouillon (cookie Next.js signé). Risque résiduel : un ancien administrateur avec un cookie volé et le cookie d'aperçu. | Acceptable ; sinon relire `admin-sessions.json` dans le proxy. |
| Info | `public/img.zip` est toujours sur le disque : le supprimer s'il ne sert plus. | Décision de l'utilisateur. |
| À vérifier en production | Les fichiers PHP de `maintenance/` (hors `site-nextjs`) n'ont pas été relus : ils sont en cours de modification par ailleurs. | Revue séparée si le site de maintenance reste en ligne. |

Non relu en détail faute de budget : `components/admin/Editeur.tsx` (rendu React, pas d'`innerHTML` trouvé), pages publiques
une à une. Recherche globale faite : seuls `JsonLd`, `DonneesDomaines` (JSON échappé) et le thème (couleur validée
`#rrggbb`) utilisent `dangerouslySetInnerHTML`.

Contrôles : `npx tsc --noEmit -p .` OK, `npx eslint .` 0 problème, `npx next build` OK ; test local : `/img.zip` → 403,
`/api/vue` en « chunked » → 204 ignoré.

## Corrigé le 2026-12-04 (version de production `../site-pim-js`)

- `store.ts` : un état verrouillé est relu (5 essais) et un état illisible n'est plus jamais réécrit vide.
- `archiver()` : nom d'archive toujours libre (aucune écrasée).
- `purger` : les images envoyées depuis moins d'une heure sont gardées.
- `proxy.ts` : l'aperçu d'une fiche retirée exige une session d'admin encore ouverte (lecture de `admin-sessions.json`).
- Corps des routes d'images : bornés par nginx (`client_max_body_size` 128k, 9m pour les images de l'admin).
- CSP : `frame-src` limité à YouTube (nocookie) et Vimeo (les vidéos des blocs étaient bloquées), `upgrade-insecure-requests`.
- Next.js 16.4.6 → 16.5.0 ; `npm audit` : 0 vulnérabilité.
