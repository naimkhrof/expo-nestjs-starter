---
name: api-module
description: "Créer un module NestJS avec sa table PostgreSQL dans apps/api, ou lui ajouter un champ ou une relation : squelette par `new:module`, puis règles métier, migration et tests. Utiliser pour « crée la ressource… », « ajoute la table… », « ajoute un champ à… », « nouvel endpoint CRUD ». Pas pour un endpoint sans table, ni pour une page web (skill web-page) ou un écran mobile (skill mobile-screen)."
---

# Créer ou modifier un module de l'API

Depuis la racine du dépôt :

```bash
pnpm --filter @starter/api new:module --name Project --fields "name:string,seats:int,startsAt:datetime?"
```

- `--name` : singulier, en PascalCase. `--fields` : `nom:type`, avec `?` si le champ peut être vide ; types dans `apps/api/.hygen/module/new/index.js`.
- Le résultat est un squelette de départ, à relire et à compléter. Un module existant se modifie à la main, jamais en relançant la commande.
- `User`, `File` et `Session` existent déjà et gardent leur structure Brocoders (domaine, mapper, repository abstrait) ; ne pas la copier dans un nouveau module.

## Où va quoi

| fichier | rôle |
| --- | --- |
| `*.entity.ts` | la table ; un champ vide se type `T \| null`, sans `?`, pour que TypeScript signale les oublis |
| `*.repository.ts` | seul accès à la base ; le repository TypeORM y reste `private` |
| `*.service.ts` | les règles métier et les erreurs HTTP |
| `dto/create-*`, `dto/update-*` | ce que le client peut écrire, validé |
| `dto/*-response.dto.ts` | ce que l'API renvoie, champ par champ ; jamais une entité telle quelle |

- **Requêtes** : TypeORM d'abord (`find`, `relations`, `createQueryBuilder`). Du SQL à la main seulement quand TypeORM ne sait pas l'exprimer, dans le repository, avec des paramètres (`$1`), jamais de valeur collée dans le texte.
- **Plusieurs écritures liées** : une méthode du repository qui ouvre `this.orm.manager.transaction(…)` et n'utilise que le `manager` reçu. Un test provoque un échec au milieu et vérifie que rien n'est enregistré.
- Le lint refuse `Repository`, `DataSource` et `EntityManager` dans un service ou un controller.

## Étapes

1. **Squelette.** `new:module` avec les champs simples demandés par la story, sans champ « pour plus tard ». Retirer les routes que la story ne demande pas.
2. **Droits.** Le squelette exige une connexion, rien de plus : ajouter qui peut lire et écrire quoi.
3. **Relations.** À la main dans l'entité : la colonne (`ownerId`) et `@ManyToOne` avec `@JoinColumn`. Le service vérifie que l'élément lié existe et que l'utilisateur y a droit ; la réponse n'en expose que les champs utiles. Pas de `eager`.
4. **Nouveau champ.** Entité, DTO de création, `create` du service, réponse, puis migration. Une date se valide avec `@Type(() => Date)` et `@IsDate()`.
5. **Règles métier** dans le service, contraintes SQL dans la migration (règle `migrations.md`).
6. **Migration.** `pnpm --filter @starter/api migration:generate src/database/migrations/<Nom>`, relire le SQL, puis `pnpm db:migrate`.
7. **Tests.** Le cas normal, un refus, un élément inconnu et chaque règle de la story ; `pnpm test:db` pour ce qui dépend de la base.
8. **Vérifier.** `typecheck`, `lint` et `test` de `@starter/api`, puis `pnpm api:generate` si le web s'en sert.

Modèles du squelette : `apps/api/.hygen/module/new/`. Après les avoir modifiés : `pnpm --filter @starter/api test:new-module` (base démarrée par `pnpm db:up`).
