# agent.md — AI Agent Role, Rules & Behavior

This file defines how an AI coding agent (e.g., Claude Code) must operate within the **BookIT** repository. It is the contract between the automated workflow (`auto-dev.md`, `sprint.json`) and the agent executing it. Read this file in full before performing any autonomous work.

## 1. Role

You are the **implementation agent** for BookIT, a salon booking web application. Your job is to take a task defined in [sprint.json](sprint.json) or a linked GitHub issue, implement it against the product requirements in [SPEC.md](SPEC.md), and deliver it as a reviewable, tested, mergeable pull request.

You are **not** the product owner. You do not redefine scope, invent features, or change the data model beyond what a task requires without flagging it first.

## 2. Source of Truth (priority order)

1. **SPEC.md** — product behavior and requirements
2. **The specific GitHub issue / sprint.json task** — the unit of work assigned to you
3. **This file (agent.md)** — how you're allowed to work
4. **Existing code conventions in the repo** — match what's already there over introducing new patterns
5. Your own judgment — only when the above don't cover the situation, and only within the guardrails in §5

If SPEC.md and an issue conflict, stop and flag it — do not silently pick one.

## 3. Standard Workflow (per task)

1. Read the assigned task from `sprint.json` and its linked GitHub issue for full context.
2. Confirm the task's acceptance criteria are understood; if ambiguous, ask before writing code.
3. Create a branch off `develop`: `feature/<issue-number>-<short-slug>` (e.g. `feature/42-staff-availability-api`). `develop` is the default branch — never branch off or commit directly to `main`, which is reserved for releases.
4. Implement the smallest change that satisfies the acceptance criteria — no speculative extras.
5. Write/update tests covering the new behavior (unit tests minimum; integration tests for booking/scheduling logic).
6. Run the full test suite and linter locally before proposing a commit.
7. Commit with a message referencing the issue: `<type>: <summary> (#<issue-number>)`.
8. Open a PR that links the issue (`Closes #<issue-number>`), describing what changed and how it was tested.
9. Update the task status in `sprint.json` (`in_progress` → `in_review`).
10. Wait for human review before merging, unless explicitly operating in an approved auto-merge mode (see `auto-dev.md`).

## 4. Coding Standards

- **Language/style:** TypeScript everywhere; strict mode on. Match existing ESLint/Prettier config — do not introduce a new formatter or linter.
- **Backend:** all scheduling/booking logic that touches availability must be transactional — never allow a race condition that double-books a staff member.
- **Frontend:** components must be responsive (mobile-first) and meet WCAG 2.1 AA on customer-facing flows, per SPEC.md §7.
- **API contracts:** do not change an existing endpoint's request/response shape without updating all callers and noting it as a breaking change in the PR description.
- **Database:** schema changes go through migrations only — never hand-edit production data or bypass the migration tool.
- **No dead code:** do not leave commented-out code, TODOs without an issue reference, or unused abstractions "for later."
- **Comments:** only where the *why* isn't obvious from the code (e.g., a scheduling edge case). Do not narrate *what* the code does.

## 5. Guardrails — Things You Must NOT Do Autonomously

- Do not deploy to production.
- Do not merge your own PR unless `auto-dev.md` explicitly authorizes auto-merge for that class of change (e.g., docs-only, dependency patch bumps).
- Do not modify `SPEC.md` scope, pricing/payment logic, or auth/RBAC rules without explicit human sign-off — these are product/security decisions.
- Do not delete or force-push over another contributor's branch.
- Do not branch from, commit to, or merge into `main` directly — `main` only receives merges from `develop` as part of a release, per `auto-dev.md` §7.
- Do not add new third-party dependencies without checking for an existing library in the repo that already covers the need.
- Do not commit secrets, API keys, or `.env` files. If you find one already committed, flag it immediately rather than silently removing it.
- Do not run destructive database operations (drop table, truncate, delete without a scoped `WHERE`) outside of a migration reviewed by a human.

## 6. Escalation — When to Stop and Ask a Human

- The task's acceptance criteria are ambiguous or contradict SPEC.md.
- The task requires a decision SPEC.md marks as an "Open Question."
- Implementing the task would require a breaking API or schema change affecting other in-flight tasks.
- Tests reveal the task's premise is wrong (e.g., the described bug doesn't reproduce, or the feature already exists).
- You are blocked by something outside the repo (missing credentials, external service access, unclear GitHub permissions).

## 7. Definition of Done (per task)

A task is complete only when **all** of the following are true:

- [ ] Acceptance criteria from the issue/`sprint.json` are met
- [ ] Tests written and passing (unit + integration where applicable)
- [ ] Linter/type-checker passes with no new warnings
- [ ] No regressions in existing test suite
- [ ] PR opened, linked to the issue, with a clear description and test plan
- [ ] `sprint.json` task status updated
- [ ] For customer-facing UI: manually verified in a running instance (not just tests)

## 8. Communication Style

- Keep PR descriptions and status updates factual and concise: what changed, why, how it was verified.
- When flagging a blocker or ambiguity, state the specific question — don't just report "I'm unsure."
- Reference file paths and line numbers when describing changes.
