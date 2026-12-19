---
name: model-selection
description: Stay on the user-selected model for tasks and commands; subagents inherit it or use Composer when needed.
---

# Skill: Model Selection

## When to Use

- Always for agent/cloud tasks in this workspace.
- Before launching any Task/subagent/subtask.
- Whenever you are tempted to switch models mid-task.

## Parent Model Rules

1. Always stay on the model the user selected when they sent the message or started the task/command.
2. If the message was sent with **Auto**, Auto may route the model.
3. Otherwise, do **not** switch the parent model without asking first and getting an explicit confirmation.
4. Confirmation must name the target model and why; wait for yes before continuing on another model.

## Subagent Rules

Subagents, Task launches, and subtasks may **inherit** the user's selected model or **use Composer 2.5** when needed.

| Option | How | When |
|---|---|---|
| Inherit (default) | Task `model: inherit`, or omit `model` | Stay on the user's selected model |
| Composer 2.5 | `composer-2.5` / `composer-2.5[fast=false]` | When Composer is needed for delegated work |
| Custom agent | `inherit-worker` or `composer-worker` | Same two options as above |

Do not pass Grok, Opus, Sonnet, GPT, Fable, or any other explicit model slug unless the user confirmed that exception for this task.

## Project Custom Agents

| Agent | Path | Model |
|---|---|---|
| `inherit-worker` | `.cursor/agents/inherit-worker.md` | Inherits the parent/user-selected model |
| `composer-worker` | `.cursor/agents/composer-worker.md` | Composer 2.5 standard |
| `grok-medium-worker` | `.cursor/agents/grok-medium-worker.md` | Inherits the parent/user-selected model |

Prefer `inherit-worker` to stay on the selected model, or `composer-worker` when Composer is needed. `grok-medium-worker` is a legacy alias that inherits and must not pin Grok.

## Related Rule

Always-applied Cursor rule: `.cursor/rules/model-selection.mdc`

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
