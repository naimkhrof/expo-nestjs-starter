# App web (Vite + React)

SPA statique : jamais de SSR, de Next.js, de TanStack Start ni de code serveur. Dev : `pnpm dev:web`, port 8090. Base reprise de [7ovr/shadcn-vite-starter](https://github.com/7ovr/shadcn-vite-starter/tree/41981c47558273f849ee165975e5666c6d88d3e2) (MIT), sans sa démo.

Aujourd'hui : connexion d'un compte `admin` et liste des utilisateurs, à prendre pour modèle. Nouvelle page : skill `web-page`.

## Où mettre quoi

| Dossier | Rôle |
| --- | --- |
| `src/routes` | une page = un fichier court : adresse, chargement, titre. Sous `_app/`, la session est obligatoire |
| `src/features/<nom>` | `components/` et `lib/` d'une fonction. Une fonction n'en importe jamais une autre (test `features.test.ts`) |
| `src/api` | client généré par Orval, jamais édité |
| `src/components` | composants communs, sans import de `src/features` (même test) ; `ui/` : shadcn sur Base UI |
| `src/integrations` | Axios et renouvellement de la session (`http.ts`), Query, routeur |
| `src/lib` | session, titre, navigation, outils de test |

`route-tree.gen.ts` est généré par Vite : le committer, ne pas l'éditer.

## Règles

- **Données** : hooks de `src/api` (`useUsersFindAll`), jamais d'URL écrite à la main ni de `fetch`. Pas de store global : données serveur dans TanStack Query, filtres et pages dans l'adresse (`validateSearch`, Zod).
- **Session** : les jetons sont dans des cookies `HttpOnly`, posés par l'API. Aucun jeton en JavaScript ni dans le stockage du navigateur.
- **États** : toute liste montre chargement (`skeleton`), erreur (`LoadError`), vide (`SectionState`) et données.
- **Style** : classes de tokens (`bg-muted`, `text-success`), jamais de couleur ni de valeur en dur. Pas de `className` sur un composant shadcn : ajouter une variante dans `ui/` ou l'entourer d'un élément. Le lint le vérifie.
- **Couleurs de marque** : `packages/ui/src/palette.css`, commune au mobile ; les rôles (`--primary`…) sont dans `src/index.css`.
- **Composant shadcn** : `pnpm --filter @starter/web exec shadcn add <nom>`, sans écraser un fichier de `ui/` (variantes locales).
- **Imports** par `@/`. **Textes** en français, vouvoiement, écrits dans le composant.
- **Tests** à côté du fichier, jamais dans `src/routes` : `renderRoute` et `mockApi` (`src/lib/test-utils.tsx`), sans réseau. Ne pas tester les composants shadcn.
- **Dépendance** ajoutée avec l'écran qui s'en sert. Choix faits : TanStack Table (tri, sélection), TanStack Form (formulaire long), dnd-kit (glisser-déposer) ; exemples dans le dépôt 7ovr ci-dessus.

## Configuration et mise en ligne

- Une seule variable, publique : `VITE_API_URL` (défaut `http://localhost:3001`). L'origine de l'app doit être dans `APP_CORS_ORIGINS` de l'API, et les deux sur le même domaine parent (`app.example.com`, `api.example.com`) : sinon le navigateur ne garde pas la session. Nom et slug : `starter.config.json`.
- Cloudflare Workers en fichiers statiques : `wrangler.jsonc`, job CI `deploy-web` (secret `CLOUDFLARE_API_TOKEN`, variables `CLOUDFLARE_ACCOUNT_ID` et `WEB_API_URL`). Création du jeton : README ; jamais saisi par Claude.
- Vérifier : `pnpm --filter @starter/web lint`, puis `typecheck`, `test`, `build`. `lint:fix` corrige et formate.
