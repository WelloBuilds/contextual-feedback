---
name: create-skill
description: Create or update project skills using the repository's skill template and conventions.
---

# Skill: Create a Skill

## When to Use
- Use when adding a project skill or revising its structure.
- Use when a workflow needs reusable instructions for future agents.

## File Location

~~~text
.agents/skills/<skill-name>/SKILL.md
~~~

## Rules

- Use a lowercase, hyphenated folder name matching the frontmatter `name`.
- Write a description that tells agents when to select the skill.
- Include concrete project paths, commands and examples where they help the task.
- Keep relevant sections from the template. Omit sections that do not apply.
- Check for an existing skill covering the same workflow before creating one.
- Be very descriptive when creating the skills, and include any functions or files that would be needed to be used by the function I'm creating the skill for
- Update an existing `AGENTS.md` skill index if the repository maintains one.

## Skill Template

Copy this structure into the new skill's `SKILL.md`. Replace the placeholders with the actual project conventions. Include a command section when the task has a command.

~~~markdown
---
name: <skill-name>
description: <What this skill does and when to use it.>
---

# Skill: <Task Name>

## When to Use
- <A concrete request that should select this skill.>

## Command
<The actual project command and where to run it, if applicable.>

## File Location
<Paths and naming conventions for the affected files.>

## Rules
- <Project-specific requirements and important boundaries.>

## Example
<An example that shows the expected result / created component.>

## Table

<Create a table that organises or represents certain pieces of information if you need to>

## Checklist
- [ ] <A task-specific completion criterion>
- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
~~~

## Example

This is a filled example for reference. The existing `name-constants` skill covers this topic in the project.

~~~markdown
---
name: add-constant
description: Add a named constant to an API feature using project naming conventions.
---

# Skill: Add a Constant

## When to Use
- Use when a feature needs a reusable fixed value or lookup map.

## File Location
`apps/api/src/features/<feature>/constants/<name>.ts`

## Rules
- Use camelCase for the file and exported constant name.
- Keep feature-specific constants inside the feature folder.

## Example
In `apps/api/src/features/episodes/constants/detectionRunnerConstants.ts`:

    export const detectionRunnerConstants = {
      batchSize: 100,
    }

## Table

______________________________________________________
|    Constant Name     |     function               |
______________________________________________________
| BatchSize |  limits each batch to a certain size  |
______________________________________________________

## Checklist
- [ ] File and export names follow camelCase
- [ ] Constant is placed in the appropriate feature
- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
~~~

## Checklist

- [ ] Folder name matches the frontmatter name
- [ ] Description identifies the task and when to use the skill
- [ ] Commands, paths and examples match the project
- [ ] Existing skill index updated if present
- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
