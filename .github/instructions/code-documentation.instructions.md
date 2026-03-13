---
description: 'Code documentation standards — JSDoc, docstrings, and comment conventions'
applyTo: '**/*.{ts,tsx,js,jsx,py,go,rs,java,kt}'
---

# Code Documentation Standards

## Documentation Scope (Required)

Document these with JSDoc / docstrings / doc comments:

- Files/modules (purpose and scope)
- Classes
- Standalone exported functions
- Complex internal logic when the intent is non-obvious

## Documentation Rules

When documenting functions/methods:

- Add doc comments for exported functions/components and complex internal logic.
- Include parameter descriptions for complex or non-obvious parameters.
- Include return descriptions when the return value is not immediately obvious.
- Keep descriptions concise (one to two sentences maximum).
- Focus on the **why** and **what**, not the **how**.

## Do Not Document

- Types, interfaces, enums, or utility types (they are self-documenting).
- Classes declared inside functions or other local/nested patterns.
- Inline comments explaining line-by-line behavior.
- Example snippets inside comments.

## Intent Documentation (Critical)

AI agents cannot infer **why** a decision was made. Always document:

- **External constraints**: Legal requirements, third-party API limitations, SLA thresholds.
- **Business rules**: Domain-specific logic that cannot be inferred from code alone.
- **Non-obvious decisions**: Why a particular library, pattern, or workaround was chosen.
- **Boundary conditions**: Why specific magic numbers, thresholds, or limits exist.

### Preferred

```
/** Maximum retry attempts before circuit breaker triggers.
 *  Value aligned with upstream provider SLA (3s timeout × 3 attempts = 9s budget). */
const MAX_RETRIES = 3;
```

### Avoid

```
// Set max retries to 3
const MAX_RETRIES = 3;
```

## Style Guidance

- Prefer self-explanatory names and structure over explanatory comments.
- Avoid redundant comments that restate obvious code.
- Keep documentation minimal, targeted, and maintainable.

## Review Checklist

- Files, classes, standalone functions, and hooks are documented where needed.
- Doc comments stay concise and focus on intent.
- Parameter and return descriptions are present only when they add clarity.
- No inline comments and no comment examples were introduced.
- Types were not documented.
- Business rules and external constraints have intent documentation.
