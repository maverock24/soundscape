---
description: 'OWASP-aligned security standards for application code'
applyTo: '**/*'
---

# Security Standards

## Guiding Principle

Apply defense in depth. Every layer must validate its own inputs and enforce its own
access controls — never assume a previous layer has done it.

## Input Validation

- Validate all inputs at API/service boundaries using a schema validation library (Zod, Joi, Pydantic, etc.).
- Never trust client-side validation alone.
- Reject invalid input early — fail fast.
- Use allowlists (expected values) over denylists (blocked values).
- Sanitize user input before rendering in HTML contexts (XSS prevention).

### Preferred

```ts
const userInput = schema.parse(req.body); // validated and typed
```

### Avoid

```ts
const userInput = req.body as UserDto; // unvalidated type assertion
```

## Authentication & Authorization

- Enforce authentication on all non-public endpoints.
- Use the project's established auth middleware — do not reinvent auth.
- Check authorization for every resource access, not just route-level.
- Use principle of least privilege for API keys, tokens, and service accounts.
- Never expose internal IDs that allow enumeration without authorization checks.

## Sensitive Data

- Never log PII, tokens, passwords, or API keys.
- Never include sensitive data in error messages returned to clients.
- Use DTO/response schemas to explicitly control which fields are returned.
- Encrypt sensitive data at rest and in transit.
- Use environment variables for secrets — never hardcode them.

## Error Handling

- Return generic error messages to clients (don't leak stack traces or internal details).
- Log detailed errors server-side with structured logging.
- Use consistent error response shapes across the API.
- Handle all error cases explicitly — no silent failures.

## SQL Injection & Query Safety

- Use parameterized queries or ORM query builders — never string concatenation.
- If raw SQL is necessary, use parameterized placeholders.
- Validate and sanitize all values used in dynamic queries.

## SSRF Prevention

- Validate and whitelist outbound URLs when the server makes requests based on user input.
- Never allow arbitrary URL fetching without validation.
- Block internal network ranges (127.0.0.1, 169.254.x.x, 10.x.x.x, etc.) in user-supplied URLs.

## Dependency Security

- Regularly audit dependencies for known vulnerabilities.
- Pin dependency versions in production.
- Review new dependencies before adding — prefer well-maintained, widely-used packages.
- Remove unused dependencies.

## Configuration

- Use secure defaults — require explicit opt-in for permissive settings.
- Disable debug mode in production.
- Set appropriate CORS, CSP, and security headers.
- Use HTTPS everywhere.

## Review Checklist

- All inputs validated at boundaries.
- Authentication enforced on all non-public endpoints.
- Authorization checked per-resource.
- No sensitive data in logs or error responses.
- Parameterized queries used for all database access.
- Secrets stored in environment variables, not code.
- Security headers configured (CORS, CSP, HSTS).
- Dependencies audited for vulnerabilities.
