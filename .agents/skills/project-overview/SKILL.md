---
name: project-overview
description: High-level overview of the project, stack, structure, features, conventions and key scripts.
---

# Skill: Project Overview

## When to Use
- Use this skill to understand the project structure before working on a task.
- Use it as a reference for naming conventions, imports, feature anatomy and available scripts.

## Stack

| Layer | Technology |
| --- | --- |
| Runtime | Bun for the existing API and SDK workflows, Node for Ace commands |
| HTTP framework | AdonisJS shell with existing Hono feature routes still in place |
| Language | TypeScript |
| Database | PostgreSQL via Drizzle ORM and the postgres driver |
| Migrations | Drizzle Kit, configured in `apps/api/drizzle.config.ts` |
| Validation | Zod |
| CLI | AdonisJS Ace with project feature generators |
| i18n | `src/core/i18n/translator.ts` provides a small catalog helper. AdonisJS i18n is planned and is not installed |
| Cache and queue | No Redis or BullMQ integration in the current API package |
| Checks | TypeScript and the project lint script |

## Project Layout

~~~text
apps/api/
├── ace.js                 # Ace entry point
├── adonisrc.ts            # Adonis application configuration
├── bin/                   # Console and HTTP entry points
├── start/                 # Routes, kernel and environment setup
├── config/                # Adonis configuration
├── commands/              # Project Ace commands
├── scaffolding/           # Feature templates and Ace command loader
├── exceptions/            # Adonis exception handler
├── scripts/               # Seed script and lint command
├── drizzle/               # Generated SQL migrations and metadata
├── drizzle.config.ts      # Drizzle Kit configuration
└── src/
    ├── server.ts          # Existing Hono server entry point
    ├── index.ts           # Existing Hono application
    ├── core/              # Shared errors, validation, queries and translation helper
    ├── db/                # Drizzle database client
    ├── models/            # Drizzle table definitions
    └── features/          # Domain feature code

packages/sdk/              # Client SDK
├── src/                   # Event capture, queue, transport and public exports
└── package.json           # SDK build and development scripts
~~~

## Contextual Feedback Repository Topology

| Workspace | Role |
| --- | --- |
| `apps/api` | Ingestion API and detection, findings and feedback workflows |
| `packages/sdk` | Client SDK that captures events and sends them to the API |
| `docs` | Project documentation, including the migration baseline |
| `.agents/skills` | Project development skills |

The SDK is a separate package with its own public exports. API changes should preserve the SDK contract unless a task explicitly changes it.

## Feature Anatomy

Feature folders contain the parts needed by that feature. Not every folder is required.

~~~text
apps/api/src/features/<feature>/
├── controllers/           # HTTP actions
├── routes/                # Feature route declarations
├── services/              # Domain operations and queries
├── validators/            # Zod request schemas
├── enums/                 # Named values
├── types/                 # TypeScript data shapes
├── constants/             # Feature constants where needed
└── serializers/           # Response shaping where needed
~~~

Drizzle tables live in `src/models`, not in feature folders. New feature routes must be registered from `start/routes.ts` when using Adonis. Existing Hono routes are registered in `src/index.ts`.

## Features

| Feature | Description |
| --- | --- |
| `ingestion` | Validates and processes incoming event batches |
| `events` | Event operations |
| `visitors` | Visitor creation, lookup and updates |
| `sessions` | Session operations |
| `episodes` | Detects and manages behavioral episodes |
| `findings` | Aggregates episodes into findings and manages finding status |

## Authentication

The current API uses workspace and request context checks in the existing ingestion flow. Consult the migration baseline for the current behavior.

## Authorization

Workspace handling varies by endpoint. Preserve the existing contract when migrating routes.

## Path Aliases

The API package defines `#start/*` and `#exceptions/*` in `package.json`. Feature code generally uses relative imports. Use the existing alias or relative path conventions in the file being edited.

~~~ts
import router from '@adonisjs/core/services/router'
import EventsService from '../services/EventsService.js'
~~~

## Naming Conventions

| Artifact | Convention | Example |
| --- | --- | --- |
| Controllers and services | PascalCase class and file | `EventsController.ts` |
| Route files | camelCase | `eventsRoute.ts` |
| Validator files | camelCase | `eventsValidator.ts` |
| Constants | camelCase | `detectionRunnerConstants.ts` |
| DB columns | snake_case | `workspace_id` |
| TypeScript properties | camelCase | `workspaceId` |
| API response keys | Follow the existing endpoint contract | `workspaceId` |

## Key Scripts

Run from the repository root for checks and from `apps/api` for API commands.

~~~bash
bun run lint             # Project lint rules
bun run check            # TypeScript check
bun run typecheck        # Same TypeScript check
~~~

~~~bash
node ace list            # Available Ace commands
node ace make:feature events --dry-run
bun run dev              # Existing Hono server
bun run dev:adonis       # Adonis server with watch
bun run db:generate      # Generate Drizzle migrations
bun run db:migrate       # Apply pending migrations
bun run db:seed-templates # Seed feedback templates
bun run db:studio        # Open Drizzle Studio
~~~

The SDK package provides `bun run build` and `bun run dev` from `packages/sdk`.

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
