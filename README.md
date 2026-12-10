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

## Infrastructure Docker

SkillHub utilise Docker Compose pour gérer son infrastructure
de développement.

### Services disponibles

| Service        | Technologie                | Port local | Responsabilité                             |
| -------------- | -------------------------- | ---------- | ------------------------------------------ |
| PostgreSQL     | PostgreSQL 17              | 5432       | Persistance des données métier             |
| Redis          | Redis 7.4                  | 6379       | Files d'attente et traitements asynchrones |
| RustFS         | Stockage compatible S3     | 9000       | Stockage des fichiers                      |
| RustFS Console | Interface d'administration | 9001       | Administration du stockage                 |
| RustFS Init    | AWS CLI                    | Aucun      | Initialisation automatique du bucket       |

### Prérequis

- Docker Desktop ou Docker Engine.
- Docker Compose V2.
- Docker démarré sur la machine.

Vérifier l'installation :

```bash
docker --version
docker compose version
```

### Configuration

Depuis la racine du projet, créer le fichier `.env`
à partir du fichier `.env.example`.

Sous Windows (PowerShell) :

```powershell
Copy-Item .env.example .env
```

Sous Linux ou macOS :

```bash
cp .env.example .env
```

Les valeurs fournies sont destinées au développement local.
Le fichier `.env` ne doit jamais être versionné.

### Démarrage de l'infrastructure

Vérifier la configuration Docker Compose :

```bash
docker compose config --quiet
```

Télécharger les images Docker :

```bash
docker compose pull
```

Démarrer les services :

```bash
docker compose up -d
```

Vérifier leur état :

```bash
docker compose ps -a
```

PostgreSQL, Redis et RustFS doivent être `healthy`.

Le conteneur `rustfs-init` doit terminer avec le statut
`Exited (0)`. Ce comportement est normal : il initialise
le bucket de stockage puis s'arrête.

### Bases de données

Une seule instance PostgreSQL héberge les bases de données
des différents microservices.

| Microservice     | Base de données     |
| ---------------- | ------------------- |
| Identity Service | `skillhub_identity` |
| Course Service   | `skillhub_course`   |
| Resource Service | `skillhub_resource` |

Chaque microservice possède son propre utilisateur PostgreSQL
et ne doit pas accéder directement aux bases des autres services.

La Gateway ne possède aucune base de données métier.

Les bases et les utilisateurs sont automatiquement créés lors
de la première initialisation du volume PostgreSQL.

Pour mettre à niveau une instance locale déjà initialisée
après une modification du script :

```bash
docker compose up -d --force-recreate --wait postgres
docker compose exec postgres bash /docker-entrypoint-initdb.d/01-init.sh
```

### Stockage des fichiers

SkillHub utilise RustFS, un serveur de stockage objet
auto-hébergé compatible avec le protocole S3.

- API S3 : http://localhost:9000
- Console d'administration : http://localhost:9001
- Bucket : `skillhub-resources`

Les identifiants de développement sont définis dans le
fichier `.env`.

Le bucket est automatiquement créé par le conteneur
`rustfs-init`.

Les fichiers sont stockés sur le disque physique de la
machine hôte via un volume Docker persistant.

Aucun compte AWS ni abonnement cloud n'est nécessaire.

### Vérification des services

Afficher les bases PostgreSQL :

```bash
docker compose exec postgres psql -U skillhub_admin -d postgres -c "\l"
```

Vérifier Redis :

```bash
docker compose exec redis sh -c 'REDISCLI_AUTH="$REDIS_PASSWORD" redis-cli ping'
```

Résultat attendu : `PONG`.

Vérifier l'initialisation du stockage objet :

```bash
docker compose logs rustfs-init
```

### Commandes utiles

| Commande                       | Description                         |
| ------------------------------ | ----------------------------------- |
| `docker compose up -d`         | Démarrer l'infrastructure           |
| `docker compose ps -a`         | Afficher l'état des conteneurs      |
| `docker compose logs -f`       | Suivre les logs                     |
| `docker compose logs postgres` | Consulter les logs PostgreSQL       |
| `docker compose logs redis`    | Consulter les logs Redis            |
| `docker compose logs rustfs`   | Consulter les logs RustFS           |
| `docker compose stop`          | Arrêter les services                |
| `docker compose start`         | Redémarrer les services             |
| `docker compose down`          | Supprimer les conteneurs et réseaux |
| `docker volume ls`             | Lister les volumes persistants      |

### Persistance des données

Les données sont conservées dans trois volumes Docker :

- `postgres_data` : données métier.
- `redis_data` : données Redis et files d'attente.
- `rustfs_data` : fichiers et ressources pédagogiques.

L'arrêt ou la recréation des conteneurs ne supprime pas
les données contenues dans ces volumes.

> [!WARNING]
> La commande `docker compose down -v` supprime les volumes
> et toutes les données associées.
> Elle doit uniquement être utilisée pour réinitialiser
> volontairement un environnement de développement.

### Sécurité

Les ports de l'infrastructure sont exposés uniquement
sur l'interface locale (`127.0.0.1`) pour le développement.

Les identifiants administrateur fournis dans `.env.example`
ne doivent jamais être utilisés en production.

Les communications entre conteneurs utilisent le réseau
Docker interne et les noms des services.
