---
name: use-database-transactions
description: Wrap multi-step database operations in transactions to ensure atomicity.
---


# Skill: Use Database Transactions

## When to Use
- Use when a controller action or service performs multiple database writes that must all succeed or all fail together.
- Use when creating, updating, or deleting multiple related records in a single operation.

~~~ts
import { db } from '../../db/index.js'

const result = await db.transaction(async (tx) => {
  // Execute each participating Drizzle query through tx.
  return performRelatedWrites(tx)
})
~~~
Pass tx to helper functions explicitly. performRelatedWrites represents a feature function to implement. The retry and read-only patterns below require corresponding implementations.

## Import

```ts
import { Database } from '@/core/database/transactions'
```

## Patterns

### Pattern 1 — `Database.transaction()` (most common)

Wraps a callback in a transaction. All model operations inside the callback automatically use the transaction via `AsyncLocalStorage` — no need to pass `trx` manually. Commits on success, rolls back and re-throws on error.

```ts
const transfer = await Database.transaction(async () => {
	const transfer = await Transfer.create({ userId })

	await Transaction.create({
		transferId: transfer.id,
		type: TransactionType.Expense,
		amount: -body.amount,
	})

	await Transaction.create({
		transferId: transfer.id,
		type: TransactionType.Income,
		amount: body.amount,
	})

	return transfer
})
```

### Pattern 2 — `Database.transactionWithRetry()` (deadlock-prone operations)

Same as `transaction()` but automatically retries on deadlocks and serialization failures with exponential backoff.

```ts
const result = await Database.transactionWithRetry(async () => {
	const account = await Account.find(accountId)
	await account.update({ balance: account.balance - amount })
}, {
	maxRetries: 3,
	backoffMs: 100,
})
```

### Pattern 3 — `Database.readOnlyTransaction()` (read-heavy reports)

Optimized for read-only operations — uses `READ_COMMITTED` isolation and a read-only connection.

```ts
const report = await Database.readOnlyTransaction(async () => {
	const userCount = await User.count()
	const activeCount = await User.where('status', 'active').count()
	return { userCount, activeCount }
})
```

### Pattern 4 — `Database.beginTransaction()` (manual control)

Use only when you need fine-grained lifecycle control. Prefer `Database.transaction()` in most cases.

```ts
const trx = await Database.beginTransaction()
try {
	await TransactionContext.run(trx, async () => {
		await User.create({ email: 'test@example.com' })
	})
	await trx.commit()
} catch (error) {
	await trx.rollback()
	throw error
}
```

## Key Behaviour

- Model operations inside `Database.transaction()` automatically detect the active transaction — no need to pass `trx` to every call.
- If any operation throws inside the callback, the entire transaction is rolled back.
- The error is re-thrown after rollback, so controller error handling still works normally.

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] `Database.transaction()` used for any multi-step write operation
- [ ] No partial writes possible — all related records created/updated/deleted inside the same transaction
- [ ] Return value from the callback captured and used after the transaction
- [ ] `Database.transactionWithRetry()` used for operations prone to deadlocks
- [ ] the TypeScript check passes
- [ ] the configured lint check passes
