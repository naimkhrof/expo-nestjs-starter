---
name: web-page
description: "Créer ou modifier une page de l'app web (apps/web) : route TanStack Router, appels par le client Orval, tableau, formulaire, états et tests. Utiliser pour « ajoute une page », « nouvel écran web », « liste de… », « formulaire de… » dans apps/web. Pas pour l'app mobile (skill mobile-screen) ni pour l'API (skill api-module)."
---

# Créer une page web

Conventions : `apps/web/CLAUDE.md`. Modèle à lire avant d'écrire : `src/routes/_app/index.tsx` et `src/features/users/`. Copier leur forme, ne pas en inventer une autre.

1. **Planche.** L'écran a une planche validée ; sinon, s'arrêter et passer par le skill `design`.
2. **API.** L'endpoint existe et décrit sa réponse (`@ApiOkResponse`, `nullable: true` quand c'est le cas). Sinon, le faire d'abord dans `apps/api`. API lancée : `pnpm api:generate`.
3. **Fonction.** `src/features/<nom>/components/` et, au besoin, `lib/` (schéma Zod de l'adresse, règles pures).
4. **Route.** `src/routes/_app/<adresse>.tsx` : `validateSearch`, `loaderDeps`, `loader` avec `void queryClient.prefetchQuery(get…QueryOptions(…))`, `head: () => pageTitle('…')`, `component`. Attendre la donnée (`await ensureQueryData`) seulement si la page n'a pas de sens sans elle, par exemple un détail en 404 (`notFound()`).
5. **Navigation.** Une entrée dans `src/lib/navigation.ts` si la page est au premier niveau.
6. **Lecture.** Le hook généré avec les mêmes paramètres que le `loader` ; `keepPreviousData` pour une liste paginée. Les quatre états : chargement, erreur, vide, données.
7. **Écriture.** Hook de mutation généré, puis `invalidateQueries({ queryKey: get…QueryKey() })`. Bouton désactivé pendant l'envoi, message d'erreur dans la page.
8. **Tests.** Route réelle avec `renderRoute` et `mockApi` : le cas normal, un refus ou un échec, et la règle propre à la page.
9. **Vérifier.** `lint:fix`, `typecheck`, `test`, `build` de `@starter/web`, puis la page dans le navigateur, en clair, en sombre et à 375 px de large.
