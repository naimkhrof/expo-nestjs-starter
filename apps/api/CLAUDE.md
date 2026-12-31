# API (NestJS 11, Brocoders)

## Architecture

- **Nouveau module, table ou champ** : skill `api-module`, puis `nestjs-best-practices`. Une entité, un repository, un service, une réponse écrite champ par champ.
- `auth`, `users`, `session` et `files` gardent la structure Brocoders (domaine, mapper, repository abstrait) ; ne pas l'étendre aux nouveaux modules.
- Pas d'entité inutile pour un endpoint sans persistence.
- Un exemple `POST(Request)` destiné à Next.js ou Expo se traduit vers NestJS, avec le routage et la validation existants. Les controllers HTTP restent ici.

## Base et migrations

- `pnpm db:up`, `pnpm db:migrate`. Les migrations vivent dans `src/database/migrations`.
- Règles d'écriture des migrations : `.claude/rules/migrations.md`.
- **Sauvegardes**, hors du dépôt (`~/<slug>-backups` ou `DB_BACKUP_DIR`) : `pnpm db:backup`, `pnpm db:backup:verify <fichier>` (base jetable), `pnpm db:restore <fichier> --force`.

## Sécurité et configuration

- Limite de débit globale (`@nestjs/throttler`, `app.module.ts`) : `APP_THROTTLE_LIMIT`, `APP_THROTTLE_TTL_MS`. Une route sensible la resserre avec `@Throttle`. Connexion et mot de passe oublié : `@LimitPerAccount`, 10 essais par minute pour un même e-mail et une même adresse.
- **Session** (`src/auth/session-cookies.ts`) : jetons dans la réponse pour le mobile ; en cookies `HttpOnly` pour le web, qui envoie `X-Session-Mode: cookie`. Ne jamais lire un cookie sans cet en-tête (CSRF).
- Derrière un mandataire (hébergeur), régler `APP_TRUST_PROXY` : sans lui, tous les clients comptent sous une seule adresse.
- `APP_PUBLIC_SIGNUP=false` : l'inscription par e-mail et les connexions sociales répondent 404 (`PublicSignupGuard`).
- Swagger (`/docs`) n'est pas servi quand `NODE_ENV=production`.
- Tout front web (`apps/web`) a son origine dans `APP_CORS_ORIGINS`.

## Tests

- **Unitaires** : `pnpm test`. **E2e** : `pnpm test:e2e` (`test/**/*.e2e-spec.ts`), base remplie (`pnpm db:seed`), `pnpm mail:up` et API lancées à part ; la CI les joue.
- **Base** : `pnpm test:db` (`test/db/*.db-spec.ts`) sur une base jetable créée à côté de celle de travail, détruite à la fin. `migrations.db-spec.ts` monte puis descend toutes les migrations. Les contraintes SQL propres à l'app s'y testent aussi (`createTempDatabase`).

## Mise en ligne (Railway)

- **Configuration en code** : `.railway/railway.ts` (README du dossier). `cd .railway && pnpm install --ignore-workspace`, `railway config plan`, puis `railway config apply`. Sur un projet existant, `railway config pull` d'abord.
- **Services** : `Postgres` (volume), `api` (`apps/api/Dockerfile`, déployé après une CI verte, migrations en pré-déploiement), `backup` (chaque jour à 3 h UTC, `pg_dump` vers un bucket S3 compatible, `backups/postgres/` ; règle d'expiration à poser sur le bucket).
- **Environnements** : `production` (données réelles) et `staging` (domaine `*.up.railway.app` généré, base jetable, sans sauvegarde) ; les deux déploient `main`. Une migration passe d'abord en staging. Mise en place : `.railway/README.md`.
- **Domaines** : à ajouter dans `railway.ts` avec `BACKEND_DOMAIN`, `FRONTEND_DOMAIN`, `APP_CORS_ORIGINS`. Swagger n'est pas servi en production.
- **Secrets** : `AUTH_*_SECRET` et `BACKUP_S3_*` restent chez Railway (`preserve()`), jamais dans le dépôt.
- **Restaurer une sauvegarde** : `railway tcp-proxy create -s Postgres --port 5432`, puis `pg_restore --no-owner --no-acl -j 4` dans une base vide, puis supprimer le proxy.
- **Commande ponctuelle sur la production** : `railway run --service api -- …`, avec `DATABASE_URL` pointée sur le proxy.
