---
name: add-seeder
description: Populate the database with initial or reference data using a feature seeder.
---


# Skill: Add a Database Seeder

## When to Use
- Use this skill when you need to populate the database with initial or reference data.
- Use when adding test/dev data via factories.

## Ace Command
```bash
node ace make:seeder <feature>
# e.g.
node ace make:seeder transactions
```

The generator creates the seeder file **and automatically appends the feature name to
`src/constants/seedersList.ts`** for run-order control. No other file needs to be touched.

## File Locations

```
src/features/<name>/seeders/<Name>Seeder.ts     # seeder file (auto-created)
src/constants/seedersList.ts                    # ordering config (auto-updated)
```

## How Auto-Discovery Works

The dispatcher and ordered discovery described here require a project implementation. The current seed script runs through `bun run db:seed-templates`.

the planned db:seed workflow scans **all** `src/features/*/seeders/*Seeder.ts` files at runtime and
runs each one — no central registration file required.

`src/constants/seedersList.ts` only controls **run order** (dependency ordering).
Seeders listed there run first in the defined sequence; any unlisted seeders run after.

## Example

### Seeder

Seeders are plain classes with a `static async seed()` method — they do **not** extend a base class.

```ts
import Example from '@/features/examples/models/Example'

export default class ExampleSeeder {
	static async seed() {
		await Example.createMany([
			{ name: 'Item One', description: 'First item' },
			{ name: 'Item Two', description: 'Second item' },
		])
	}
}
```

If the seeder must be idempotent (safe to re-run), guard with an existence check:

```ts
static async seed() {
	const existing = await Example.count()
	if (existing > 0) return

	await Example.createMany([
		{ name: 'Default Item' },
	])
}
```

### Factory (for test data)

```ts
import BaseFactory from '@/core/orm/factories/BaseFactory'
import Example from '../models/Example'

export default class ExampleFactory extends BaseFactory {
	protected model = Example

	definition() {
		return {
			name: this.faker.commerce.productName(),
			description: this.faker.lorem.sentence(),
		}
	}
}
```

Usage:

```ts
import ExampleFactory from '@/features/examples/factories/ExampleFactory'

const item = await ExampleFactory.create()
const items = await ExampleFactory.createMany(10)
const named = await ExampleFactory.create({ name: 'Fixed Name' })
```

## Controlling Run Order

If the new seeder depends on data from another seeder (e.g., roles before users), confirm
that its feature name appears **after** its dependency in `src/constants/seedersList.ts`.
The `make:seeder` generator appends to the end of the list, which is safe for most cases.
Reorder manually only when a strict dependency requires it.

## Running Seeders

```bash
# Project template or workflow required for db:seed.
# Project template or workflow required for db:seed.
# Project template or workflow required for reset.
```

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] Seeder file is in `src/features/<name>/seeders/`
- [ ] Seeder class has a `static async seed()` method (no base class)
- [ ] Data inserts use `createMany` or are guarded to be safe to re-run
- [ ] If the seeder has FK dependencies, its feature name is ordered correctly in `seedersList.ts`
- [ ] the TypeScript check passes
- [ ] the configured lint check passes
