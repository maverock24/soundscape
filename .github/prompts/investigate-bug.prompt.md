---
description: 'Investigate and diagnose a bug — structured root cause analysis'
agent: 'agent'
tools: ['vscode', 'read', 'search', 'execute', 'web']
---

# Investigate Bug

Investigate and diagnose the following bug. Do NOT fix it yet — your job is root cause analysis.

## Bug Description

{{{ input }}}

## Investigation Protocol

### 1. Reproduce

- Identify the exact steps to trigger the bug.
- If error messages exist, locate their origin in the codebase.
- Note the affected files, components, and data paths.

### 2. Trace the Call Chain

- Start from the symptom (error, wrong output, crash).
- Walk backward through the call chain to the root cause.
- Document each hop: `File → Function → Line → What happens`.

### 3. Identify Root Cause

Classify the root cause:

| Category         | Examples                                                  |
|------------------|-----------------------------------------------------------|
| Logic error      | Wrong condition, off-by-one, missing edge case            |
| Data issue       | Null where not expected, wrong type, stale cache          |
| Race condition   | Concurrent writes, async ordering, missing lock           |
| Config error     | Wrong env var, missing feature flag, bad default          |
| Dependency issue | Breaking change in library, missing polyfill, version conflict |
| Integration gap  | API contract mismatch, missing error handling at boundary |

### 4. Assess Impact

- What is broken? (feature, endpoint, page, workflow)
- Who is affected? (all users, specific role, specific condition)
- Is data corrupted or at risk?
- Is there a workaround?

### 5. Propose Fix Strategy

Provide a fix recommendation (do NOT implement):

```
ROOT CAUSE ANALYSIS

Bug: <one-line summary>
Symptom: <what the user sees>
Root Cause: <category> — <explanation>
Affected Files: <list>

Call Chain:
  1. <file> → <function> → <what happens>
  2. <file> → <function> → <what happens>
  ...

Impact:
  Severity: <low | medium | high | critical>
  Affected Users: <scope>
  Data Risk: <none | potential | confirmed>

Recommended Fix:
  Approach: <description>
  Files to Modify: <list>
  Risk: <low | medium | high>
  Tests Needed: <what to verify>
```

Route the fix through the Orchestrator for proper planning and implementation.
