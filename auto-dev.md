# auto-dev.md — End-to-End Automated Dev Workflow

This document describes how BookIT tasks move from **backlog to merged code** with an AI agent driving execution, per the rules in [agent.md](agent.md), against the plan in [SPEC.md](SPEC.md) and [sprint.json](sprint.json). It is the runbook for both a human running the agent interactively and any CI automation wrapping it.

## 1. Pipeline Overview

```
sprint.json task  →  GitHub issue  →  branch  →  implement  →  test  →  PR  →  review  →  merge  →  deploy
      │                                                                              │
      └──────────────────────── status synced back into sprint.json ────────────────┘
```

## 2. Preconditions

- `sprint.json` reflects the current sprint's task list, each task linked to a GitHub issue (`github_issue.number`).
- The agent has repo access: read/write to branches, open PRs, comment on issues. It does **not** have merge/admin rights unless explicitly granted for an approved auto-merge class (§6).
- CI (lint, typecheck, unit tests, integration tests) is configured to run on every PR.
- `agent.md` is up to date and takes precedence over this file for behavioral rules.

## 3. Step-by-Step Workflow

### Step 1 — Task selection
- Pull the next task from `sprint.json` where `status: "todo"` and all `depends_on` tasks are `status: "done"`.
- Fetch the linked GitHub issue for full description, comments, and any updated acceptance criteria.
- Mark the task `status: "in_progress"` in `sprint.json` and commit that change.

### Step 2 — Branch
- Create `feature/<issue-number>-<slug>` off the default branch (`develop`).
- Never work directly on `develop` or `main`.

### Step 3 — Implement
- Follow `agent.md` §3–§4 (workflow + coding standards).
- Scope the change strictly to the task's acceptance criteria — no unrelated refactors bundled in.
- If the task turns out to need a decision outside the agent's authority (per `agent.md` §5–§6), stop, comment on the GitHub issue with the specific blocker, and set the `sprint.json` task `status: "blocked"`.

### Step 4 — Test
- Run the full test suite, linter, and type-checker locally.
- Add/extend tests for the new behavior; do not decrease coverage.
- For any change touching the booking/scheduling engine, run the concurrency/race-condition test suite explicitly (double-booking prevention is a hard requirement — SPEC.md §7).
- For customer-facing UI changes, run the app locally and manually exercise the happy path and at least one edge case before proceeding.

### Step 5 — Commit & PR
- Commit messages: `<type>(<scope>): <summary> (#<issue-number>)` — types: `feat`, `fix`, `test`, `chore`, `refactor`, `docs`.
- Open a PR titled after the issue, with:
  - `Closes #<issue-number>`
  - Summary of what changed and why
  - Test plan (what was run, what was manually verified)
  - Any flagged risks or follow-ups
- Set `sprint.json` task `status: "in_review"` and link the PR URL.

### Step 6 — Review
- Default: **human review required** before merge for all `P0`/`P1` tasks and anything touching auth, RBAC, payments, or the scheduling engine.
- CI must be green (lint, typecheck, tests) before a human is asked to review.
- Address review comments as additional commits on the same branch — do not force-push over review history unless requested.

### Step 7 — Merge
- Squash-merge into `develop` once approved and CI is green.
- Delete the feature branch after merge.
- Set `sprint.json` task `status: "done"`.

### Step 8 — Deploy
- Deployment to staging is automatic on merge to `develop` via CI/CD.
- Production deploys happen via a separate release process: `develop` → `main` through a release PR, promoted manually by a human. The agent never merges into `main` or triggers a production deploy (agent.md §5).

### Step 9 — Sync
- After merge, update `sprint.json` (`status: "done"`, closed issue link) and post a short summary comment on the GitHub issue.
- If new follow-up work was discovered during implementation, create a new task entry in `sprint.json` and a corresponding GitHub issue rather than expanding the current one's scope.

## 4. Failure Handling

| Failure | Action |
|---|---|
| CI fails (lint/type/test) | Fix on the same branch; do not open PR until green |
| Task blocked by ambiguity/spec conflict | Set `status: "blocked"`, comment on issue with the specific question, stop work on that task |
| Dependency task not yet done | Skip task, pick next eligible task, do not implement out of order |
| Flaky/unrelated test failure | Re-run once; if still failing, flag in PR description rather than silently skipping the test |
| Production incident during a task | Halt sprint work, follow incident process (outside this doc's scope) |

## 5. Status Values (sprint.json)

`todo` → `in_progress` → `in_review` → `done`, with a side state `blocked` reachable from `in_progress` or `in_review`.

## 6. Auto-Merge Policy (opt-in, narrow scope)

Auto-merge without human review is permitted **only** for:
- Dependency patch/minor version bumps with passing CI and no changelog flags for breaking changes
- Documentation-only changes (`*.md`, no code)

Everything else — all feature work, all schema/API changes, anything touching booking logic, auth, or payments — requires human approval, per `agent.md` §5.

## 7. Branching Strategy

- **`develop`** — default branch. All feature branches are cut from here; all PRs target this branch. Auto-deploys to staging.
- **`main`** — release/production branch. Never branched from or merged into directly by the agent. Updated only via a release PR (`develop` → `main`), opened and merged by a human, which triggers the production deploy.
- **`feature/<issue-number>-<slug>`** — one per task, cut from `develop`, merged back into `develop`, deleted after merge.

## 8. Ownership

- **Product/scope decisions:** human product owner (SPEC.md is the record of truth once updated)
- **Sprint planning:** human, reflected in `sprint.json`
- **Implementation execution:** AI agent, per `agent.md`
- **Merge/deploy authorization:** human, except the narrow auto-merge cases in §6
- **Release (`develop` → `main`) and production deploy:** human only
