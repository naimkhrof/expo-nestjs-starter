# Expo + NestJS starter

Monorepo pnpm/Turborepo :
- `apps/mobile` : Expo SDK 58, Expo Router, Uniwind.
- `apps/backoffice` : back-office admin, Expo web seul.
- `apps/api` : NestJS 11 Brocoders, PostgreSQL/TypeORM.
- `packages/ui` : tokens et primitives partagés, livrés en sources.

Chaque app a son `CLAUDE.md`, chargé quand on y travaille. Règles à portée : `.claude/rules/`.

## Projet

- Branche d'intégration : `main`
- Discovery et backlog : Obsidian `~/Documents/Obsidian/Second Brain/Projects/<Projet>/` (`Product Context.md`, `Discovery.base`, `Backlog.base`)
- Maquette : lien du document Claude Design dans `Product Context.md`
- Vérifier : `pnpm check` ; `pnpm test:db` si migration ; `pnpm build` si config ou dépendances
- Plateformes testées : iOS et Android dès le premier écran
- Quota CI : à adapter au compte GitHub du produit
- Langues : anglais et arabe (`apps/mobile/src/translations`)
- Décisions : `Product Context.md › Décisions` (Obsidian), réécrit en place
- Type : produit
- Tokens : `packages/ui/src/tokens.css` ↔ planche `Design system`

## Où lire quoi

Chaque information vit à un seul endroit ; on la réécrit à l'état nouveau, sans amendement.
- **Produit** (vision, cible, objectif mesurable, contraintes, décisions) : `Product Context.md` dans Obsidian (clé `Discovery et backlog`).
- **Discovery** (le pourquoi) : une note par entretien, recherche, observation, besoin ou hypothèse ; propriétés `type`, `statut`, `date`, `preuve` (F/M/E/H), `sources`, `stories`.
- **Backlog** (le quoi) : une note par epic ou story ; propriétés `type`, `statut` (idée, prête, en cours, livrée, abandonnée), `priorité` (P1 à P3), `version`, `epic`, `besoins`, `change`. Une story : « En tant que… je veux… afin de… » et 2 à 5 critères d'acceptation.
- **Comportement du logiciel** (le comment) : `openspec/specs/`, alimenté par les changes archivés ; un change par story (`openspec/changes/`). Avec le code, ses tests et ses migrations, c'est la vérité durable.
- **Interface** : un seul document Claude Design (clé `Maquette` de `## Projet`).
- **Sortie** : `apps/mobile/RELEASE.md`. **Licences** : `THIRD_PARTY.md`.
- **Procédures** : skills `openspec-*` (`.claude/skills/`), `design` (plugin `workflow`) ; `generate` puis `nestjs-best-practices` (ressource CRUD de l’API).

## Routage (sujet → à charger)

| sujet | lire ou invoquer |
| --- | --- |
| idée, besoin, story à écrire | `Product Context.md`, `Discovery.base`, `Backlog.base` ; skill `openspec-explore` |
| story `prête` | la note de la story, skill `openspec-propose` |
| change à coder | skill `openspec-apply-change`, le change dans `openspec/changes/` |
| écran, maquette | skill `design`, `apps/mobile/CLAUDE.md`, plugin `expo` |
| backend | `apps/api/CLAUDE.md`, skill `nestjs-best-practices` |
| bug | le code concerné et son test ; story `idée` si ce n'est pas immédiat |

## Méthode

- Discovery → story `prête` → `openspec-propose` → `openspec-apply-change` → `openspec-archive-change`. La config (`openspec/config.yaml`, schéma `openspec/schemas/naim-flow`) relie chaque change à sa story et finit par un groupe Vérification.
- Une story = un change = une session. Un seul push en fin de session.

## Conventions

- Backend d'abord : modèle de données, puis API et tests, puis écrans.
- Les endpoints appartiennent à NestJS, jamais aux routes Expo.
- **Aucun code sans appelant** ajouté « pour plus tard » : ni table ou colonne sans lecteur, ni dépendance sans importeur.
- **Rien d'inventé** : une règle métier, un texte ou un chiffre absent des sources est une question au client.
- Aucune clé serveur dans `EXPO_PUBLIC_*`. Aucun secret dans le dépôt (`.env`, clé de signature, identifiant EAS).
- Réutiliser `packages/ui`, les tokens et le client Axios/TanStack Query ; nouvelle persistance : skill `generate` (relational), en gardant domaines, repositories et mappers Brocoders.
- Design : aucun écran codé sans planche validée, éditée en place avant le code ; jamais de planche par US.

## Commandes

- **Vérifier** (clé `Vérifier` de `## Projet`) : typecheck et lint en parallèle, puis les tests, plus le lint des instructions ; `pnpm test:db` (migrations sur base jetable) ; `pnpm build` (bundles et API, sans build natif) ; `pnpm expo:doctor` ; `pnpm test:starter`.
- **Une app** : `pnpm --filter @starter/{mobile,api,backoffice} …`.
- **Base** : `pnpm db:up`, `pnpm db:migrate`, `pnpm db:backup`.
- `pnpm starter:init` précède `pnpm setup:env`.

## CI

Un projet issu du starter est en général privé (quota : clé `Quota CI` de `## Projet`). `ci.yml` s'exécute sur le dernier commit poussé ; son `paths-ignore` saute les pushs qui ne touchent que des `.md`, `CLAUDE.md`, `.claude/` ou les modèles d'issue.

## Pièges

- MMKV/Nitro exigent un development build : Expo Go ne fonctionne pas.
- Jest : `forceExit` est dans chaque config, y compris pour un `jest <chemin>` lancé à la main ; c'est une soupape, un handle ouvert se corrige à la source (`--detectOpenHandles`, fermeture dans `afterAll`). Un test qui attend jusqu'à son `testTimeout` est cassé, pas un délai à allonger. Sous Claude Code, Jest 30 passe en rapport agent (échecs et résumé seulement) : un silence n'est pas un blocage ; lancer les suites longues en arrière-plan.
- Cloudflare, Railway et Expo : MCP `cloudflare`, `railway`, `expo` du projet (`.mcp.json`, OAuth, chargés à la demande), jamais le tableau de bord. Les clés d'accès (R2, jetons d'API) se créent à la main.

## graphify

Graphe du code dans `graphify-out/` (local, non versionné, AST sans LLM, reconstruit par les hooks git). S'il existe, l'interroger avant de chercher dans le code, et le dire aux sous-agents : `graphify query "<question>"`, `def`, `callers`, `outline <fichier>`, `affected` ; détail dans le skill `graphify`. Après une modification non committée : `graphify update .`.
