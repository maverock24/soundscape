---
description: 'Git workflow conventions — branching, commits, and pull request standards'
applyTo: '.github/**/*'
---

# Git Workflow Standards

## Branch Naming

```
<type>/<short-description>

Examples:
  feat/user-authentication
  fix/login-redirect-loop
  refactor/database-connection-pool
  chore/update-dependencies
  docs/api-documentation
```

Allowed types: `feat`, `fix`, `refactor`, `chore`, `perf`, `test`, `docs`.

## Conventional Commits

All commits must follow Conventional Commits format:

```
<type>(<scope>): <short description>

<body>

Refs: <plan_id>
```

### Rules

- **type**: `feat`, `fix`, `refactor`, `chore`, `perf`, `test`, `docs`.
- **scope**: The primary domain or app affected.
- **description**: Imperative mood, lowercase, no period at end.
- **body**: Explain the what and why (not the how).
- **Refs**: Link to the plan ID from the Planner agent.

### Preferred

```
feat(api): add rate limiting to authentication endpoints

Implements sliding window rate limiter using Redis.
Limits: 10 attempts per 15-minute window per IP.

Refs: pln_042
```

### Avoid

```
fix stuff
update code
wip
```

## Pull Request Standards

### PR Title

Match the conventional commit format:

```
<type>(<scope>): <short description>
```

### PR Description

Must include:

1. **Summary**: What changed and why.
2. **Plan Reference**: `Refs: pln_<NNN>`.
3. **Testing**: What was tested and how.
4. **Breaking Changes**: If any, clearly documented.
5. **Debt**: Link to debt registry entries if applicable.

### PR Size

- Keep PRs focused — one logical change per PR.
- Target: under 400 lines of diff (excluding generated files).
- If a feature is large, split into staged PRs.

## Code Review

- All PRs require at least one review before merge.
- Reviewer must verify: scope compliance, test coverage, security, accessibility.
- Use the agent-defined severity scale for issues.
- Resolve all critical/significant issues before merge.

## Branch Protection (Recommended)

- Require PR reviews before merge.
- Require status checks to pass (lint, type check, tests).
- Require branches to be up to date before merge.
- No force pushes to main/develop.

## Review Checklist

- Branch name follows convention.
- Commit messages follow Conventional Commits.
- PR description includes summary, plan reference, and testing.
- PR is focused and reasonably sized.
- No WIP commits in the final branch.
