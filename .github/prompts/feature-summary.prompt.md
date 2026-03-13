---
agent: 'agent'
description: 'Generate a feature summary document from implementation details'
tools: [read, search, edit, vscode]
---

# Feature Summary Generator

Analyze the recent implementation and produce a structured feature summary.

## Instructions

1. Read the implementation files.
2. Read the plan (if referenced).
3. Read the review findings (if referenced).
4. Produce a summary document.

## Output Format

Save to `.github/docs/features/<feature-name>/summary.md` with:

```markdown
# Feature: <name>

## Overview
Brief description.

## Plan Reference
pln_<NNN>

## Changes
- List of files modified with brief explanation

## Architecture Decisions
- Key decisions and their rationale

## Testing
- Tests added and what they cover

## Known Limitations / Debt
- Any technical debt registered

## Date
YYYY-MM-DD
```

## Feature to Summarize

{input}
