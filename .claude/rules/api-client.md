---
paths:
  - "apps/web/src/api/**"
  - "apps/api/src/**/*.controller.ts"
  - "apps/api/src/**/*.dto.ts"
  - "apps/api/src/**/domain/*.ts"
---
# Contrat entre l'API et l'app web

- `apps/web/src/api` est généré par Orval depuis Swagger : ne jamais l'éditer. Un type faux se corrige dans les décorateurs Swagger de l'API.
- Route, DTO ou domaine modifié : API lancée (`pnpm dev:api`), `pnpm api:generate`, puis typecheck de `@starter/web`. Le client généré est committé avec l'API.
- Un champ qui peut être nul porte `nullable: true` ; une réponse porte `@ApiOkResponse` ou `@ApiCreatedResponse`.
- Le nom de la méthode du controller donne celui du hook : `UsersController.findAll` devient `useUsersFindAll`.
