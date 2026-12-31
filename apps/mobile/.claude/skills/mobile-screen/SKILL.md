---
name: mobile-screen
description: "Créer ou modifier un écran de l'app mobile (apps/mobile) : route Expo Router, primitives Uniwind, appels Axios et TanStack Query, traductions, tests. Utiliser pour « ajoute un écran », « nouvel écran mobile », « écran de l'agent » dans apps/mobile. Pas pour l'app web (skill web-page) ni pour l'API (skill api-module)."
---

# Créer un écran mobile

Conventions : `apps/mobile/CLAUDE.md`. Module natif, build, mise à jour ou API Expo : plugin `expo`, pas de mémoire.

1. **Planche.** L'écran a une planche validée ; sinon, s'arrêter et passer par le skill `design`.
2. **API.** L'endpoint existe dans `apps/api` ; sinon, le faire d'abord. Jamais de route serveur Expo.
3. **Route.** `src/app/<adresse>.tsx`, court : paramètres et composition. Le reste va dans `src/features/<nom>/`.
4. **Données.** `client` de `src/lib/api` dans un `useQuery` ou un `useMutation` de `src/features/<nom>/api.ts`. Types alignés sur les DTO de l'API.
5. **Interface.** Primitives de `@/components/ui` et classes de tokens ; pas de couleur en dur. Zones sûres (`SafeAreaView`), clavier (`react-native-keyboard-controller`), longue liste (`FlashList`), cible d'au moins 44 points.
6. **Textes.** Clés dans chaque fichier de `src/translations`, affichées par `tx` ou `translate` (règle `.claude/rules/translations.md`).
7. **États.** Chargement, erreur avec « Réessayer », vide, données ; et hors réseau si l'écran sert sur le terrain.
8. **Tests.** À côté du composant, avec `setup` et `render` de `@/lib/test-utils`.
9. **Vérifier.** `typecheck`, `lint` et `test` de `@starter/mobile`, puis l'écran sur iOS et Android, en clair et en sombre.
