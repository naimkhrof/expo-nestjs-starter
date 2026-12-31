# Expo + NestJS Starter

Starter réutilisable : **Expo SDK 58 / React Native 0.88 / React 19.3**, Expo Router, Uniwind/Tailwind, composants Obytes, app web Vite/React/TanStack, NestJS 11, TypeORM/PostgreSQL, pnpm et Turborepo.

## Créer une application

Sur GitHub, choisir **Use this template → Create a new repository**, ou utiliser :

```sh
gh repo create mon-app --template naimkhrof/expo-nestjs-starter --private --clone
cd mon-app
```

Prérequis : Node.js 24 LTS (`nvm use`), pnpm et Docker démarré. La version pnpm 10.34.9 est épinglée dans `package.json`.

```sh
pnpm starter:init --name "Mon App" --slug mon-app --scope monapp --bundle-id com.example.monapp
pnpm install --frozen-lockfile
pnpm setup:env
pnpm db:up
pnpm db:migrate
pnpm ios # premier build local ; pnpm android pour Android
```

Ce premier build compile et installe le dev client avec MMKV/Nitro, puis démarre Metro. Pour les sessions suivantes, arrêter ce serveur avec `Ctrl+C`, puis lancer `pnpm dev` pour le mobile et l'API ensemble.

`starter:init` fonctionne aussi avec `node scripts/init.mjs …` avant installation. Il personnalise `starter.config.json`, les packages et filtres pnpm, Docker Compose et les exemples des guides. `--dry-run` prévisualise sans écrire. Lancer cette commande **avant** de générer les `.env` ; elle refuse de modifier l’identité après leur création.

`starter.config.json` est l’unique source du nom, slug, schéma de lien et identifiant natif. Les builds development/preview reçoivent les suffixes `.development` / `.preview`, afin de pouvoir cohabiter avec la production. Choisir ses propres bundle IDs avant diffusion.

## Services et mobile

- API : http://localhost:3001 ; Swagger : http://localhost:3001/docs (fermé quand `NODE_ENV=production`).
- App web : `pnpm dev:web`, http://localhost:8090. Connexion avec un compte `admin` de l’API (après `pnpm db:seed` : `admin@example.com`, mot de passe `secret`). L’origine est déjà dans `APP_CORS_ORIGINS` de l’exemple d’environnement de l’API.
- Metro : port 8081. `pnpm dev:api` et `pnpm dev:mobile` démarrent séparément les apps.
- `pnpm dev` (`scripts/dev.mjs`) arrête les anciens lancements du dépôt, démarre Docker et Postgres, et prend le port suivant quand un autre projet tient le sien (Postgres, API, web, Metro) ; l'API reçoit le port de la base et l'origine de l'app web. Metro (`apps/mobile/scripts/start.mjs`) refait seul prebuild et `expo run:ios` quand l'empreinte native (`@expo/fingerprint`) a changé depuis le dernier build, quand `ios/` manque ou que l'app n'est pas sur le simulateur démarré ; `pnpm ios` force le build.
- `pnpm ios` / `pnpm android` créent le development build local, avec Xcode / Android Studio. **MMKV et Nitro nécessitent un development build** : les commandes mobiles `dev` et `start` ciblent explicitement le dev client.
- `pnpm --filter @starter/mobile web` ouvre l'app mobile dans un navigateur. `EXPO_PUBLIC_API_URL` reste `http://localhost:3001` : en dev, l’app remplace `localhost` par l’adresse du Mac qui sert Metro (téléphone physique sur le même Wi-Fi, émulateur Android) ; une URL distante n’est jamais modifiée.
- `pnpm mail:up` lance l’inbox SMTP facultative sur http://localhost:1080 pour les emails du boilerplate.
- `pnpm db:down` arrête les conteneurs sans supprimer le volume. Chaque projet Compose utilise son nom propre ; ne pas réutiliser le volume d’une autre application.

`pnpm dev` utilise l'interface interactive de Turbo : sélectionner `@starter/mobile#dev` avec les flèches, puis appuyer sur `Entrée` pour envoyer les raccourcis à Expo (`i` : iOS, `a` : Android, `r` : recharger, `m` : menu développeur). `Ctrl+Z` rend le focus à Turbo. `pnpm dev:mobile` donne directement le terminal Expo ; lancer alors `pnpm dev:api` dans un second terminal.

Après une modification des dépendances ou de la configuration native, `pnpm dev` refait le build iOS de lui-même (`pnpm ios` le force) ; pour Android, `pnpm --filter @starter/mobile exec expo prebuild --platform android` puis `pnpm android`. Si plusieurs équipes Apple sont sur le Mac, renseigner `ios.appleTeamId` dans `app.config.ts` : sinon le build échoue sur la question de l'équipe. Un rechargement JavaScript ne peut pas ajouter Nitro/MMKV à un ancien binaire.

`setup:env` crée les trois `.env` sans écraser les fichiers existants. Le mot de passe PostgreSQL est généré une fois et partagé entre Compose et l’API ; les quatre secrets JWT sont générés séparément. Les exemples ne contiennent aucune clé réelle. Les `.env` restent locaux. Après modification des identifiants PostgreSQL, un volume initialisé conserve ses anciens identifiants.

`pnpm db:seed` est **facultatif et réservé au développement** : le seed upstream crée les rôles/statuts et deux comptes de démonstration (`admin@example.com`, `john.doe@example.com`, mot de passe `secret`). Il n’est jamais exécuté automatiquement. Ne pas lancer ce seed en production.

## Structure

```text
apps/mobile/       Expo Router, composants UI, stockage MMKV, i18n, Axios/Query ; importe les tokens de design
apps/api/          NestJS, auth, fichiers, Swagger, TypeORM, limite de débit et générateurs Hygen
apps/web/          SPA Vite + React (port 8090) : connexion admin et liste des utilisateurs ; client de l’API généré depuis Swagger
packages/ui/       @starter/ui : palettes communes, tokens et primitives du mobile (Button, Input, Text), livrés en sources
scripts/           Initialisation, environnements, sauvegarde de la base, smoke test
.claude/           Réglages et règles à portée ; skills par app : api-module et nestjs-best-practices (api), web-page et shadcn (web), mobile-screen (mobile)
.github/           CI et modèles d’issues (US, bug)
openspec/          Specs, changes et schéma naim-flow (OpenSpec)
```

`apps/mobile/RELEASE.md` est le modèle de la sortie sur les stores (checklist, captures, fiches, confidentialité, EAS) ; `apps/mobile/store/` accueille les fiches.

L’API se règle par variables (`apps/api/.env.example`) : `APP_PUBLIC_SIGNUP=false` ferme l’inscription et la connexion sociale (404), `APP_THROTTLE_LIMIT` / `APP_THROTTLE_TTL_MS` fixent la limite de débit, `APP_TRUST_PROXY` le nombre de mandataires de confiance.

Les scripts d’installation interactifs upstream retirés du projet source ne sont pas réintroduits. Un module de l’API (table, service, routes) part d’un squelette, à compléter selon le skill `api-module` :

```sh
pnpm --filter @starter/api new:module --name Example --fields "name:string,note:string?"
pnpm --filter @starter/api migration:generate src/database/migrations/AddExample
pnpm db:migrate
```

## Vérifier

```sh
pnpm test:starter
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm test:db      # migrations montées puis descendues sur une base jetable (base démarrée par pnpm db:up)
pnpm expo:doctor
```

Sauvegarde de la base de développement : `pnpm db:backup` (fichier compressé dans `~/<slug>-backups`, ou `DB_BACKUP_DIR`), `pnpm db:backup:verify <fichier>` (restaure dans une base jetable et compare le nombre de lignes de chaque table) et `pnpm db:restore <fichier> --force`.

Pas de pull request : un push sur `main` lance la CI. Elle exécute les tests d’initialisation, les contrôles des apps, le build, les migrations, `pnpm test:db`, puis un smoke test de l’API et Swagger ; elle détecte aussi ce qui a changé depuis le dernier run vert de `main` (sorties `mobile`, `web`, `api`, à brancher sur un déploiement) et peut se lancer à la main (`workflow_dispatch`). `pnpm build` compile NestJS, l'app web et exporte les bundles iOS/Android ; il ne compile pas les binaires natifs. Les e2e upstream demandent leurs propres fixtures/services et ne sont pas inclus dans `pnpm test`.

## Méthode de travail avec Claude Code

Le skill `design` vient du plugin privé `workflow` du porteur (`workflow@naim-workflow`, activé dans `.claude/settings.json`) ; sur une nouvelle machine : `claude plugin marketplace add naimkhrof/naim-workflow` (dépôt privé). Les skills OpenSpec (`openspec-*`) sont dans `.claude/skills/` ; la CLI s'installe par Homebrew (`brew install openspec`).

Inspirée des [bonnes pratiques Anthropic](https://code.claude.com/docs/en/best-practices) : chaque information vit à un seul endroit.

| Quoi | Où |
| --- | --- |
| Vision, cible, objectif mesurable, décisions | `Product Context.md` (Obsidian) |
| Entretiens, recherches, besoins, hypothèses | `Discovery.base` (Obsidian) |
| Epics, stories, priorités | `Backlog.base` (Obsidian) |
| Comportement attendu, conception, tâches | OpenSpec : un change par story (`openspec/changes/`), specs en vigueur dans `openspec/specs/` |
| Vérité durable | Specs, code, tests, migrations, Swagger |

1. **Comprendre** : chaque entretien, recherche ou observation devient une note Discovery ; Claude en tire besoins et hypothèses.
2. **Décider** : un besoin retenu devient une story dans le Backlog, liée à ses sources, avec ses critères d'acceptation, statut `prête`.
3. **Spécifier** : `/openspec-propose` crée le change de la story (proposal avec la section Story, specs, design, tasks) ; tu le valides.
4. **Développer** : `/openspec-apply-change` code tâche par tâche, jusqu'au groupe Vérification, fusionne dans `main` et pousse.
5. **Clôturer** : `/openspec-archive-change` met à jour `openspec/specs/` et passe la story à `livrée`.

## Jeton Cloudflare de l'app web

Procédure ponctuelle, à faire à la main, une fois par app. Dans Cloudflare › My Profile › API Tokens, créer un jeton avec le modèle « Edit Cloudflare Workers », nommé `GitHub CI <domaine>` ; Account Resources = le compte de l'app, Zone Resources = la zone du domaine. Le coller soi-même : `gh secret set CLOUDFLARE_API_TOKEN --repo <owner>/<repo>`. La CI lit aussi les variables `CLOUDFLARE_ACCOUNT_ID` et `WEB_API_URL`.

## IA et EAS

Aucun chat ni fournisseur IA n’est livré. Les clés serveur ne doivent jamais entrer dans `EXPO_PUBLIC_*` ni `VITE_*`.

Pour EAS, lier votre propre projet depuis `apps/mobile` avec `eas init`, puis configurer vos secrets et profils. Aucun identifiant EAS tiers, signature de distribution ou projet Expo existant n’est lié. Les builds cloud, soumissions et OTA restent des actions distinctes.

[CLAUDE.md](CLAUDE.md) donne à Claude Code les commandes, conventions et pièges du projet.

Les sources, licences et adaptations sont documentées dans [THIRD_PARTY.md](THIRD_PARTY.md). Les documents, contenus et historique Git du produit Dhikr sont exclus.
