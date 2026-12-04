# État du projet (à mettre à jour en fin de tâche)

Dernière mise à jour : 2026-12-03. Dernier commit sur `main` : `5c9989a` (poussé sur GitHub le 2026-12-03).

## Fait
- Site public complet (42 pages), administration refaite (navigation, éditeur visuel, médiathèque, images partagées, « Produits par domaine », outil « Ajuster l'image »).
- Cohérence texte/image auditée ; contrôle automatique des pages sans défaut (débordement, images cassées, doublons).
- Photos d'atelier placées : Teca-Print TPE 151, Swissqprint, presse de découpe (Machines-outils), fond blanc.
- Page À propos remise **à l'identique de 8 h le 2026-12-02** (citations visibles, note interne visible) sur demande de l'utilisateur.
- Typographie française (espaces insécables) ; citations masquées sans cadre vide.

- 2026-12-02 (soir) : contrôle complet OK (49 pages, 264 liens, affichage 375/768/1280 px sans défaut). Page Plaque constructeur remise en ligne avec images industrielles (laser, face avant, étiquette SNCF) ; photo de pupitre manquante réparée. Admin non testé en connecté (login par l'utilisateur).

- 2026-12-02 : audit sécurité (code + attaques locales) : connexion `/admin` (blocage après 5 échecs, CSRF, origine, sessions serveur), formulaire de contact (jeton, cookie lié, captcha, anti-rejeu, limites, pas de pièce jointe, anti-injection d'en-têtes), fichiers sensibles (403), traversée de chemin, API admin sans session (401/403), `npm audit` (0 faille), pas de secret dans git. Ajout : `proxy.ts` refuse PUT/DELETE/PATCH (405). Côté serveur : `CONTACT_MODE=smtp` (le poste de dev est en mode « fichier »), `ADMIN_USER` non standard, nginx (X-Real-IP, limite de débit, blocage TRACE, IP de bureau pour `/admin`).

- 2026-12-02 : SEO ciblé sur les mots-clés sans bon classement (étiquettes aluminium / métalliques / souples / industrielle) : titres, descriptions et une phrase de texte sur `etiquette-vins-spiritueux`, `facade-metal`, `etiquette-plastique` (code, non commité). Pages déjà 1res à 3es (Lexan, insert alu cosmétique, devis/fabrication clavier à membrane) volontairement non touchées.

- 2026-12-02 : SEO étendu à tout le site (matrice 31 mots-clés × 43 pages) : textes ajoutés sur clavier à membrane, Lexan, élastomère, gravure aluminium, étiquettes (souples, vins, cosmétique), contact. À faire côté utilisateur pour monter encore : Google Business Profile, Search Console, liens entrants, contenu plus riche sur les pages courtes (impression numérique ~130 mots, PLV/luxe ~150-220 mots).

- 2026-12-02 : mode d'envoi `CONTACT_MODE=sendmail` ajouté (équivalent de `mail()` de PHP sur OVH, sans identifiants SMTP ; `SENDMAIL_PATH` facultatif, défaut `/usr/sbin/sendmail`) dans `lib/server/config.ts` et `mail.ts`. Non testé (pas de messagerie locale sur le poste de dev) : à vérifier à la mise en ligne. Expéditeur du site de maintenance : `postmaster@pim-industrie.com`.

- 2026-12-02 (contrôle final) : **brouillon resynchronisé** (18 volets « Ce produit chez vous » et 1 texte en ligne avaient disparu du brouillon : « Publier le site » les aurait effacés ; sauvegarde dans le dossier temporaire de la session). Garde-fou ajouté au tableau de bord (alerte si la publication retirerait du contenu en ligne) ; activité récente sans le bruit des tentatives refusées (compteur 24 h à part) ; stats : plus de comptage dans les cadres/robots pilotés ; redirections : `/fr/contact`, `/fr/mentions-legales`, `/en/legal-notice`, `/de/impressum` et adresses de rubrique (`/pages/industrie`…) ; volets de la page Plaque constructeur sans doublon.

- 2026-12-02 (veille sécurité + juridique) : polices auto-hébergées (`next/font`, plus aucun appel à Google ; CSP resserrée) ; « Protection des données » corrigée (il n'existe pas de bandeau cookies : texte faux retiré ; base légale, hébergeur OVH sous-traitant, statistiques sans cookie, 13 mois) ; mentions légales alignées ; stats conservées 395 jours. Dépendances mises à jour (react/react-dom 19.3.1, nodemailer 10.6.3, sharp 0.35.6, cross-spawn 7.1.2 : `npm audit` = 0 faille). **À faire** : **Next.js 16.5 + correctif de sécurité du 15 décembre 2026** (8 failles « high », seulement sur 16.5.x) ; **CGV** : pénalités de retard à 1,5 × le taux légal (minimum légal 3 ×) et indemnité de 40 € absente — **décision de l'utilisateur (2026-12-02) : on ne change rien, ne plus le proposer** ; clauses particuliers (médiateur de la consommation) si vente aux particuliers.

- 2026-12-02 : contenu publié par l'utilisateur (À propos + images partagées). Bug corrigé : publier une seule page publiait toutes les images partagées ; désormais seules celles affichées sur la page partent (`publier()` dans `lib/server/contenu.ts`), testé sur une copie isolée des données.

- 2026-12-03 : relecture complète des 50 pages (textes + visuels) → `Reste-a-faire-avant-publication.docx` (racine, ne pas commiter) : 4 bloquants (notes internes visibles Prestations/CGA/CGV, test réel du formulaire), 16 importants (photos), 33 mineurs ; 12 pages OK. Notes internes de Prestations, CGA et CGV retirées du code (non commité).

- 2026-12-03 (suite) : témoignages et logos de marques confirmés par l'utilisateur ; À propos sans `[Prénom]`/`[année]` ni note ; cartes en double renommées (Références : « Étiquette 3D (doming) ») ; fautes corrigées (guide clavier, mentions, plan du site trié). Captcha vérifié sur le build autonome (sharp + photos embarquées via `next.config.ts`). Photos fournies par l'utilisateur (14) essayées puis **abandonnées à sa demande** : brouillon, code et `public/img` remis comme avant, rien à publier pour les images.

- 2026-12-03 : 4 nouvelles photos de l'utilisateur, fond blanc (détourage classique, traits de stylo effacés), placées **dans le code** (pas de publication admin nécessaire) : Clavier à membrane i2 (nappe + connecteur), Clavier à coupelles i1 (arrêt d'urgence), Face avant plastique i4 (engin de chantier, remplace l'image médicale en double), Plaque constructeur i1 (gravure sur métal). Panneau d'engin remis à l'endroit (180°), traitement renforcé (balance des blancs, contraste local). Script : `photos2.cjs` (dossier temporaire de session).

- 2026-12-03 : page Réalisations (`entreprise/references`) : 8 fiches produits manquaient dans les cartes/filtres → ajoutées (clavier à membrane, étanche, capacitif, élastomère, électroluminescent, afficheur 7 segments, Lexan (claviers + faces), plaque constructeur). Clavier à coupelles : nouvelle photo + ancienne (i3) affichées. Non ajoutées (pas des produits) : gravure aluminium, impression numérique.

- 2026-12-03 : commit `8ea8317` venu de l'autre PC de l'utilisateur : **`data/contenu/` est désormais suivi dans git** (publie, brouillon, historique, médiathèque ; pas de clé ni de .env). `data/` reste dans `.gitignore` : un nouveau média ou une nouvelle archive demande `git add -f`.
- 2026-12-03 : pictogrammes des 8 onglets de Prestations remplacés par ceux de l'accueil (même dessin ; changement visible surtout sur Création et Sérigraphie). Non commité.
- 2026-12-03 : logos LinkedIn et YouTube (comptes PIM) ajoutés à la fin du menu (`components/Header.tsx`, styles en fin de `style.css`) ; menu resserré entre 901 et 1080 px pour tenir sur une ligne. Non commité.
- 2026-12-03 : phrase sous « Et si vous ajoutiez une touche d’exception ? » remplacée sur les 42 pages (43 occurrences, dont le bloc « Notre signature » de Luxe) + modèle de bloc admin (`blocs.ts`) : « Ensemble, nous étudions… Nos devis sont gratuits. » Non commité.
- 2026-12-03 : logos LinkedIn/YouTube déplacés à droite de « Nous contacter » sur ordinateur (composant `Reseaux` dans `Header.tsx`) ; sur mobile ils restent en bas du menu. Non commité.

- 2026-12-03 : **images de l'admin fiabilisées** (non commité, non publié). Règle unique partout (`imageEffective`) : retirée de la page > photo propre à la page > retirée partout > photo commune > code. La photo d'un produit pour un domaine = photo de l'image de son volet (commune si l'image est propre au domaine, sinon exception). Retirer suit le choix « toutes les pages / cette page » ; publier une page emporte l'état de ses images sur les autres pages ; annuler aussi ; « Retirer partout » d'un média nettoie tout le brouillon ; l'admin liste chaque emplacement avec son état (20 exceptions actuelles visibles) et les remplacements orphelins. Données migrées (8 photos de domaine → photos propres à la fiche, aucun changement visible ; 2 volets suivent enfin la photo commune : clavier gaufré machines, Lexan automatisation). Sauvegarde : dossier de notes de session `sauvegarde-avant-images`. Écrans admin vérifiés connecté en lecture (médias, éditeur, produits par domaine) ; écritures/publication testées sur une copie isolée des données.

- 2026-12-03 : À propos, frise chronologique calée à droite (année 2026) à l'arrivée (`components/FriseChrono.tsx`) ; note sous la frise : « vers la gauche pour remonter le temps ». Non commité.

- 2026-12-04 : Admin › « Produits » renommé « Réalisations » (admin seulement ; adresses inchangées). Fiches : bouton « + Ajouter une image à côté » (3 max par emplacement, `images[k].suite`, côte à côte, empilées sur mobile). Rendu vérifié par build sur données isolées ; changer une photo de domaine conserve les images ajoutées (testé) ; bouton d’ajout non testé connecté.

- 2026-12-04 : fiche réalisation, onglet « Domaines » branché sur la même règle/API que « Réalisations par domaine » (photo choisie visible et réversible) ; onglet masqué sur les fiches Luxe (sans effet sur le site) ; lecture du contenu jamais périmée après écriture. Non commité.

- 2026-12-04 : **« Réalisations » refait** (commité, non poussé, contenu non publié), règle « chaque photo est indépendante » : une seule page par réalisation (photos ; domaines avec « ① Dans la fiche », « ② Vignette » et texte ; textes ; services), filtre par domaine dans la liste (« Réalisations par domaine » redirige) ; l'éditeur et la fiche ne changent que l'emplacement choisi (« aussi ailleurs » seulement sur demande). API unique `/admin/api/realisation`. Testé sur copie des données : 532 changements sans effet ailleurs, publication/annulation OK, 34 pages publiques sans image cassée, tsc/eslint OK. Seul changement d'affichage : clavier rétroéclairé, Réalisations filtrées (aéronautique, automatisation, nautique, transports) = même photo que la page du domaine. **Clics testés dans l'admin connecté** (changer/remettre une photo, domaine ajouté/retiré, texte de domaine, retirer/remettre, éditeur visuel ; brouillon et médiathèque remis comme avant) ; non cliqué : envoi d'un fichier (dont « + Image à côté »). Les titres/textes de tuile d'un même produit restent recopiés d'un domaine à l'autre (`propagerFiche`). `CLAUDE.md` et le skill `contenu-admin` mentionnent encore l'ancien système.

## Reste à faire
- **Photos à obtenir de l'utilisateur** : vernisseuse Robert Bürkle, testeur électrique, poste de création graphique, **vraie plaque constructeur** (l'ovale chromé actuel ressemble à une pièce de luxe), photos propres à chaque domaine pour les volets « Ce produit chez vous » (~35 volets répètent les mêmes images). Version pleine taille de la photo Swissqprint (800 px actuellement).
- **Textes à décider** : reformuler la phrase « le clavier qui la pilote, protégé de l'huile et de la poussière » (page Machines-outils) ; libellés « Domaine » → « Secteur d'activité » proposés, **non appliqués**.
- **Avant la production** : FAIT le 2026-12-02 : `Disallow: /admin` retiré de `robots.txt`, zip sorti de `public/` (déplacé dans le dossier parent), build/tsc/eslint OK, SEO des 43 pages OK. RESTE : limiter `/admin` (IP/double authentification) ; tester le formulaire de contact en SMTP réel ; configurer `.env` serveur ; copier `data/` ; tester formulaire et captcha en ligne.
- Vidéo YouTube « Les moyens d'impression » : extraction bloquée (yt-dlp refusé) ; passer par le fichier d'origine fourni par l'utilisateur.

## Décisions et préférences de l'utilisateur
- Ne publie / commite / pousse qu'après un « oui » explicite ; commits sur une branche puis fusion `--ff-only` dans `main`.
- Veut des photos **réelles de l'atelier** (pas de logos ni de pictogrammes pour les machines, pas d'images IA comme photos d'atelier).
- Veut des réponses courtes en français et un usage minimal de jetons.

## Pièges rencontrés
Voir « Pièges connus » dans `CLAUDE.md`. Remplacer une image partagée efface les photos propres aux pages (vérifier `Création graphique` de Prestations, `À propos`).
