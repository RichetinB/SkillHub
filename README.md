# SkillHub

Plateforme distribuée de partage de ressources pédagogiques développée dans le cadre du module Web Services de M2 Informatique à YNOV.

Le projet privilégie l'architecture microservices, la qualité du code, les communications interservices et les traitements asynchrones.

## Architecture cible

| Application              | Technologies            | Port |
| ------------------------ | ----------------------- | ---- |
| Frontend                 | React, Vite, TypeScript | 5173 |
| API                      | NestJS, Prisma          | 3000 |
| Resource Service         | NestJS, Prisma, SDK S3  | 3001 |
| Job Runner               | NestJS, BullMQ          | 3002 |
| Media Processing Service | Python, FastAPI         | 8000 |

Infrastructure prévue : PostgreSQL, Redis, MinIO et Docker Compose.

## Prérequis

- Node.js 24 LTS
- PNPM 10.34.9
- Git

## Installation

Cloner le repository, puis depuis sa racine :

```bash
pnpm install --frozen-lockfile
```

## Développement

Chaque application peut être démarrée indépendamment depuis la racine du monorepo.

### Frontend

```bash
pnpm --filter @skillhub/frontend dev
```

### API

```bash
pnpm --filter @skillhub/api start:dev
```

### Resource Service

```bash
pnpm --filter @skillhub/resource-service start:dev
```

### Job Runner

```bash
pnpm --filter @skillhub/job-runner start:dev
```

## Qualité du code

Les configurations TypeScript et ESLint sont partagées entre les applications.

| Commande            | Description                    |
| ------------------- | ------------------------------ |
| `pnpm lint`         | Vérifier le code               |
| `pnpm lint:fix`     | Corriger les erreurs ESLint    |
| `pnpm format`       | Formater le code avec Prettier |
| `pnpm format:check` | Vérifier le formatage          |

Les commits déclenchent automatiquement les vérifications ESLint, Prettier et Commitlint via Husky et lint-staged.

## Tests

Exécuter les tests d'une application :

```bash
pnpm --filter @skillhub/api test
pnpm --filter @skillhub/api test:e2e
```

Vérifier les types TypeScript :

```bash
pnpm --filter @skillhub/api exec tsc --noEmit
```

## Structure du repository

```text
apps/
  api/
  frontend/
  resource-service/
  job-runner/
packages/
  eslint/
  typescript-config/
infrastructure/
tests/
```

## Workflow Git

- `main` : versions stables.
- `develop` : branche d'intégration.
- `feat/*` : nouvelles fonctionnalités.
- `fix/*` : corrections.
- `chore/*` : configuration et infrastructure.
- `refactor/*` : amélioration du code.
- `test/*` : tests.
- `ci/*` : intégration continue.

Chaque modification doit passer par une branche dédiée et une Pull Request vers `develop`.

Les messages de commit respectent la convention Conventional Commits.

Exemples :

```text
feat(api): add authentication
fix(resource): handle missing file
fix(auth): handle auth fix
chore(infra): configure docker compose
test(api): add health endpoint tests
```

## État du projet

- [x] Monorepo PNPM Workspaces
- [x] Configuration TypeScript et ESLint partagée
- [x] Prettier et Git hooks
- [x] Initialisation des applications NestJS
- [x] Initialisation du frontend React
- [ ] Initialisation du service Python
- [ ] Infrastructure Docker
- [ ] Intégration continue
- [ ] Communication interservices
- [ ] Fonctionnalités métiers
