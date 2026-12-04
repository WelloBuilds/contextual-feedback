---
name: add-job
description: Add a BullMQ background job using the project's BaseWorker and QueueManager infrastructure.
---

# Skill: Add a Background Job

## When to Use
- Use when adding async background processing (emails, calculations, scheduled tasks, etc.).
- Use when an operation is too slow or too heavy to run inline in a controller.

## Stack

- **BullMQ** v5 for queuing
- **Redis** as the queue backend
- Queue connections use BullMQ's **Bun Redis adapter**, configured in `src/core/jobs/redis/`.
- Keep queue connections separate from CacheXS so the adapter owns worker recovery and shutdown.
- Construct native Bun Redis clients for the adapter; BullMQ recreates them for recovery and blocking connections. CacheXS remains responsible for application/ORM caching.
- Single shared queue — all jobs go through one queue named in `src/core/jobs/config/index.ts`
- Job infrastructure lives in `src/core/jobs/`

## File Locations

```
src/config/jobsConfig.ts          # Register new job type + cron pattern
src/jobs/<Name>Worker.ts          # Worker implementation
src/core/jobs/redis/index.ts      # BullMQ producer/worker connections and lifecycle
```

## Step 1 — Register the Job Type

Add the job to `src/config/jobsConfig.ts` (starts empty until you register workers):

```ts
export const jobsConfig: Record<string, Record<string, JobOptions>> = {
	examples: {
		processExample: {
			name: 'process-example',
			pattern: '0 * * * *',   // cron: every hour
		},
	},
}
```

## Step 2 — Create the Worker

Extend `BaseWorker` and implement `processJob()`:

```ts
import type { Job } from 'bullmq'

import { BaseWorker } from '@/core/jobs'
import type { JobData } from '@/core/jobs'

type ExamplePayload = {
	userId: string
	// add your payload fields
}

export class ExampleWorker extends BaseWorker {
	constructor() {
		super('ExampleWorker')
	}

	protected async processJob(job: Job<JobData<ExamplePayload>>): Promise<void> {
		const { userId } = job.data.payload

		// your async logic here
	}
}

export const exampleWorker = new ExampleWorker()
```

> `BaseWorker` handles event listeners, logging (completed, failed, progress, stalled), and error reporting automatically.

## Step 3 — Register the Worker

Import the worker in `src/server.ts` so it starts with the server:

```ts
import '@/jobs/ExampleWorker'
```

## Dispatching a Job

Use `QueueManager` to dispatch jobs — never instantiate `Queue` directly:

```ts
import { QueueManager } from '@/core/jobs'

const queue = QueueManager.getInstance()

// Dispatch immediately
await queue.addJob('processExample', { userId: '...' })

// Dispatch with delay (seconds)
await queue.addDelayedJob('processExample', { userId: '...' }, 60)

// Dispatch on a cron schedule
await queue.addScheduledJob('processExample', { userId: '...' }, '0 * * * *')

// Dispatch with event handlers
await queue.addJob('processExample', { userId: '...' }, {
	handlers: {
		onComplete: async (jobId, data, result) => { /* ... */ },
		onFailed: async (jobId, data, error) => { /* ... */ },
	},
})
```

## JobData Structure

All jobs receive a `JobData` envelope — access your payload via `job.data.payload`:

```ts
type JobData<TPayload> = {
	id: string
	type: string
	payload: TPayload
	createdAt: Date
	scheduledFor?: Date
}
```

## Default Job Options

Configured in `src/core/jobs/config/index.ts` and applied to all jobs automatically:

- **Retries** — 3 attempts with exponential backoff (2s base)
- **Retention** — last 100 completed, last 50 failed jobs kept
- **Concurrency** — 5 jobs processed concurrently

## Checklist
- [ ] Job type registered in `src/config/jobsConfig.ts`
- [ ] Worker extends `BaseWorker` and implements `processJob()`
- [ ] Payload type defined with `type` keyword
- [ ] Worker file imported in `src/server.ts` to start with the server
- [ ] Jobs dispatched via `QueueManager.getInstance()` — never raw `Queue`
- [ ] `processJob()` handles errors gracefully (errors are caught and logged by `BaseWorker`)
- [ ] `bun check` passes
- [ ] `bun lint` passes
