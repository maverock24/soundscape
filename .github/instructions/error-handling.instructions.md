---
description: 'Error handling standards — Result patterns, error boundaries, retry strategies, and fault tolerance'
applyTo: '**/*.{ts,tsx,js,jsx,py,go,rs}'
---

# Error Handling Standards

## Core Principle

Errors are expected, not exceptional. Design every function that can fail with an explicit
error path — never rely on unhandled exceptions propagating silently.

## Result / Either Patterns

### Preferred

- Return typed result objects: `{ success: true, data }` / `{ success: false, error }`.
- Use language-native Result types where available (`Result<T, E>` in Rust/Go, discriminated unions in TS).
- Map errors at domain boundaries — internal errors stay internal, external errors are translated.
- Keep error types narrowly scoped to their domain.

```typescript
// ✓ Typed result pattern
type Result<T, E = AppError> =
  | { success: true; data: T }
  | { success: false; error: E };

function findUser(id: string): Result<User, NotFoundError | DatabaseError> {
  // explicit error return, no throw
}
```

### Avoid

- Throwing exceptions for expected control flow (user not found, validation failure).
- Catching errors without re-throwing or logging (`catch (e) {}`).
- Using string error messages as the only error type.
- Swallowing errors silently inside utility functions.

```typescript
// ✗ Throwing for expected conditions
function findUser(id: string): User {
  const user = db.find(id);
  if (!user) throw new Error("not found"); // expected case, not exceptional
  return user;
}
```

## Error Boundaries (Frontend)

- Wrap route-level components in error boundaries.
- Provide meaningful fallback UI — never show raw stack traces to users.
- Log the original error before rendering the fallback.
- Use granular boundaries: page-level, feature-level, widget-level (not one global boundary).

## Retry Strategies

### When to Retry

- Transient network failures (5xx, timeouts, connection resets).
- External service rate limits (with backoff).
- Database connection pool exhaustion.

### When NOT to Retry

- 4xx client errors (bad input won't become good input).
- Authentication failures (won't self-resolve).
- Business logic rejections.

### Retry Rules

- Use exponential backoff with jitter.
- Set a maximum retry count (3–5 is typical).
- Log each retry attempt with context.
- Define circuit breaker thresholds for repeated failures.

```
Attempt 1 → wait 100ms + jitter
Attempt 2 → wait 200ms + jitter
Attempt 3 → wait 400ms + jitter
Circuit opens after 5 failures in 30s window
```

## Circuit Breakers

- Wrap external service calls in circuit breakers.
- Track failure rate over a sliding window.
- Open the circuit when failure rate exceeds threshold (e.g., 50% over 10 calls).
- Return a fast failure response when circuit is open — no waiting for timeout.
- Half-open after cooldown period to test recovery.

## Error Logging

- Log errors with structured context: operation name, input parameters (redacted), correlation ID.
- Never log PII, tokens, or credentials in error messages.
- Use severity levels: `error` for failures, `warn` for degraded behavior, `info` for handled retries.
- Include the original error chain — don't lose the root cause when wrapping.

## Validation Errors

- Validate at the boundary (API layer, form submission, message consumer).
- Return all validation errors at once — do not fail on the first field.
- Use structured validation errors with field paths.
- Never trust validated data from external boundaries further down the call stack — re-validate if necessary.

## Review Checklist

- [ ] Every function that can fail returns an explicit error type (no naked throws for expected cases).
- [ ] Error boundaries exist at appropriate granularity (page, feature, widget).
- [ ] Retry logic uses exponential backoff with jitter and a maximum count.
- [ ] External service calls have circuit breaker protection.
- [ ] Error logs include structured context without PII.
- [ ] Validation errors are returned in bulk, not one-at-a-time.
- [ ] No empty catch blocks or swallowed errors.
