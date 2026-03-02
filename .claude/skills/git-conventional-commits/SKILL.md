---
name: git-conventional-commits
description: Enforce Conventional Commits for git commit messages by analyzing changes, checking format, and suggesting compliant messages. Use when the user is about to commit code, asks for a commit message, or wants to review commit quality.
---

# Git Conventional Commits

This skill helps the agent apply the **Conventional Commits** specification to this repository. It guides how to analyze changes, choose the right type and scope, and produce high-quality, consistent commit messages. It should also respect global git safety rules (no committing unless the user explicitly asks).

## When to Use

Use this skill whenever:

- The user says they are **ready to commit**, or asks for a **commit message**.
- The user asks to **check** whether a commit message is valid or consistent.
- The agent has just made, or helped make, a batch of code/documentation changes.

## Conventional Commit Format

### Basic Format

The basic commit message format is:

```text
<type>[optional scope]: <short summary>

[optional body]

[optional footer(s)]
```

Constraints:

- Use **lowercase** for `<type>` and `<scope>`.
- The **summary** should be written in **imperative mood** (e.g. `add`, `fix`, `refactor`) and usually under ~72 characters.
- Avoid trailing punctuation in the summary (no period at the end).

### Allowed Types

Recommend these types by default:

- `feat` – a new user-facing feature.
- `fix` – a bug fix.
- `docs` – documentation only changes.
- `style` – formatting, missing semicolons, whitespace; no code behavior change.
- `refactor` – code change that neither fixes a bug nor adds a feature.
- `perf` – performance improvement.
- `test` – adding or updating tests.
- `build` – changes to build system, dependencies, tooling.
- `ci` – changes to CI configuration or scripts.
- `chore` – other changes that do not modify src or tests (e.g. tooling, meta).
- `revert` – reverts a previous commit (include `Reverts <hash>` in body or footer).

If the repo later defines a narrower set, follow that set instead.

### Scope

- `<scope>` is **optional**, but encouraged for clarity.
- Use a short, lowercase identifier that reflects the area touched:
  - Example scopes: `api`, `auth`, `db`, `signup-page`, `checkin-service`, `docs`.
- Format: `type(scope): summary`
  - Example: `feat(checkin): add daily check-in endpoint`

### Body

The body is optional but recommended when:

- There is non-trivial behavior or side-effect.
- The change involves architectural or design decisions.
- The change is large, cross-cutting, or touches multiple modules.

Body guidelines:

- Wrap lines at ~72 characters when possible.
- Explain **what** and **why**, not line-by-line code description.
- Mention any important trade-offs or assumptions.

### Breaking Changes

Breaking changes must be clearly marked.

Two common patterns:

1. In the type: `feat!:` or `fix(api)!:` etc.
2. In the footer: `BREAKING CHANGE: <description>`

Example:

```text
feat(api)!: remove deprecated v1 endpoints

BREAKING CHANGE: v1 /users and /orders endpoints have been removed in favor
of the v2 equivalents. Clients must migrate before upgrading.
```

### Footers

Footers are used for metadata such as:

- `BREAKING CHANGE: ...`
- Issue references: `Closes #123`, `Refs #456`
- PR references if needed.

Each footer line should follow the `Token: value` style.

## Workflow for the Agent

When the user wants to commit or asks for a commit message, follow this workflow.

### Step 1: Inspect Repository State

1. Run:
   - `git status -sb` – to see branch and staged/unstaged changes.
   - `git diff` – to see unstaged changes.
   - `git diff --cached` – to see staged changes (what will be committed).
   - `git log -5 --oneline` – to observe recent commit style for this repo.
2. If the repo already has a **Conventional Commit style**, align with it (e.g. custom scopes, extra types).

> Respect global safety rules: **do not** modify git config; **do not** commit unless the user has clearly asked for it.

### Step 2: Summarize the Changes

From the staged (or planned) changes:

- Identify the **primary purpose** of the change:
  - bug fix, new feature, refactor, docs, test, etc.
- Identify affected **areas**:
  - files, modules, services, components.
- Check whether there are any:
  - breaking API/behavior changes,
  - database schema or migration changes,
  - public interface changes.

### Step 3: Choose Type and Scope

- Select the **most appropriate type** from the allowed set.
  - If there are multiple, prefer the most impactful (e.g. `feat` over `chore`).
- Select a **scope** if:
  - changes focus on a specific module/component, or
  - the project already uses scopes consistently.
- If changes are broad and cross-cutting, consider no scope or a broad one like `core`.

### Step 4: Draft the Summary Line

Create the first line:

```text
<type>[optional scope]: <short summary>
```

Guidelines:

- Summarize **what** changed at a high level.
- Use imperative: `add`, `fix`, `update`, `refactor`, `rename`, `remove`.
- Avoid references to files (like `update index.js`).

Examples:

- `feat(checkin): add daily sign-in tracking`
- `fix(notification): avoid duplicate reminder emails`
- `refactor(db): extract notification query builder`
- `docs: add database ER diagram to README`

### Step 5: Write Body and Footers (If Needed)

Include a body if any of the following is true:

- The change needs extra **context or rationale**.
- The change could surprise future maintainers without explanation.
- The change impacts multiple subsystems.

Body example:

```text
feat(checkin): add daily sign-in tracking

Implement daily check-in records with a unique (user_id, checkin_date)
constraint and basic query helpers. This will be used by the reminder job
to detect users that missed multiple days.
```

If there are related issues:

```text
Closes #123
Refs #98
```

If there is a breaking change:

```text
BREAKING CHANGE: <description>
```

## Example Templates

### Minimal Template

```text
<type>[optional scope]: <short summary>
```

### Standard Template with Body

```text
<type>[optional scope]: <short summary>

<detailed explanation of what and why>
<more details if necessary>
```

### Full Template with Breaking Change and Issue

```text
<type>[optional scope]!: <short summary>

<detailed explanation of what and why>

BREAKING CHANGE: <what changed and how to migrate>
Closes #123
```

## Example Commit Messages

```text
feat(checkin): add user daily sign-in table

Create user, checkin and notification tables for the "你好吗" app. The
schema supports daily check-ins and missed-check-in email notifications.
```

```text
fix(notification): avoid sending duplicate emails

Add a guard that checks recent notification records by user and type
before enqueuing a new email.

Closes #45
```

```text
refactor(db): extract common query helpers

Move repeated pagination and filtering logic into shared helper functions
to reduce duplication across services.
```

```text
docs: add database schema and ER diagram

Document the \"你好吗\" database schema, including user, checkin and
notification tables, and add a Mermaid ER diagram to the docs.
```

## Commit Execution Guidance

When the user explicitly asks to **create a commit**:

1. Ensure that:
   - the relevant files are saved,
   - the correct changes are staged (`git add ...`),
   - any required tests or linters have been run (if the user expects this).
2. Use the drafted commit message as:
   - the `-m` argument for a simple commit, or
   - the text body for `git commit` if an editor is opened.
3. Follow global safety rules:
   - Do **not** push unless the user asks.
   - Do **not** amend existing commits unless the user explicitly requests it and it is safe.
   - Do **not** bypass hooks (`--no-verify`) unless the user explicitly requests it.

