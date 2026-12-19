---
name: project-skill-index
description: Entry point for selecting project skills and finding their instructions.
---

# Project Skill Index

This file directs agents to the project skills relevant to each task.

## When to Use

- At the start of a task, identify the relevant project skills.
- Revisit the index when the requested work changes scope.
- A single task might need to use multiple skills

## Rules

At the start of each task, use the table below to identify relevant skills. Read each selected `.agents/skills/<name>/SKILL.md` before applying it. Revisit the table if the task expands. Choose the skills that cover the work requested, and consult their descriptions when a task falls between categories.

Use the project Ace generators for supported files. Read `ace-first-development` and `ace-cli` for the available commands and output paths. Inspect existing code before filling templates. Keep changes within the requested scope. For project changes, run `bun run lint`, `bun run check` and `bun run typecheck` from the repository root.

## Skill routing table

| Skill | When to use | What it covers |
| --- | --- | --- |
| `ace-cli` | When looking up a generator or CLI command | Ace commands, options, outputs and database scripts. |
| `ace-first-development` | Before creating API files | Which generator to use and when to create files directly. |
| `add-api-route` | When adding a complete endpoint | Coordinates route, controller, validator and response work. |
| `add-controller` | When creating or editing HTTP actions | Controller structure, request parsing, service calls and responses. |
| `add-enum` | When introducing a closed set of values | Enum naming, file placement and value conventions. |
| `add-feature` | When starting a domain feature | Feature scaffolding, file layout and registration. |
| `add-i18n` | When adding translations or localized messages | Locale keys, catalogs and the planned localization workflow. |
| `add-middleware` | When a task specifically changes middleware | Middleware organization and existing project conventions. |
| `add-migration` | When changing database structure | Named migration generation, schema examples and rollback considerations. |
| `add-model` | When adding or changing a database model | Table definitions, column naming and relationships. |
| `add-policy` | When a task specifically changes a policy | Project policy conventions. |
| `add-portal` | When introducing a distinct API surface | Portal file organization and route registration conventions. |
| `add-router` | When adding or changing route declarations | HTTP paths, controller mappings and registration. |
| `add-seeder` | When adding reference data | Seed scripts, data insertion and execution conventions. |
| `add-serializer` | When shaping API responses | Summary, brief, full and write response representations. |
| `add-service` | When implementing feature operations | Business logic, database writes and transaction boundaries. |
| `add-type` | When adding reusable TypeScript shapes | Type naming, placement and type imports. |
| `add-validator` | When defining request inputs | Zod schemas, shared list parameters and feature filters. |
| `commit-message` | When asked to write or review a commit message | The project's commit message format. |
| `controller-route-boundary` | When deciding where HTTP logic belongs | Separation of routes, controllers and services. |
| `create-skill` | When adding or restructuring a skill | The inline skill template, example and checklist. |
| `db-operations` | When asked to perform database operations | Available scripts and considerations for the target database. |
| `feature-inventory-maintenance` | When adding, renaming or removing a feature | Keeping the documented feature list current. |
| `maintain-skill-index-sync` | When adding, renaming or removing skills | Keeping this routing table aligned with skill folders. |
| `manage-feature-lifecycle` | When creating or removing a whole feature | Scaffolding and reviewing dependent files and registrations. |
| `marks-and-comment-style` | When adding or editing feature code | MARK sections and useful comment conventions. |
| `model-selection` | When a task concerns agent model choice | Respecting the user's selected model. |
| `name-constants` | When adding or renaming constants | Camel case names and feature constant locations. |
| `parent-child-delete` | When deleting a record with related records | Deciding how related records and history are handled. |
| `portals-and-auth` | When a task specifically concerns existing portal conventions | Reference for the project's portal terminology. |
| `project-overview` | When orienting yourself in the repository | Stack, layout, feature inventory and scripts. |
| `run-tests` | When running or interpreting project checks | Available checks and testing conventions. |
| `sync-apidog` | When API documentation needs synchronization | Mapping implemented endpoints and schemas to documentation. |
| `throw-errors` | When adding expected HTTP errors | Project error classes and response conventions. |
| `use-cache` | When a task involves caching | Existing cache conventions and integration status. |
| `use-database-transactions` | When multiple database operations must succeed together | Transaction boundaries and passing the transaction to helpers. |

