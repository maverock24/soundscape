---
agent: 'agent'
description: 'Create or update a sequence diagram for a feature using Mermaid syntax'
tools: [read, search, edit, vscode]
---

# Create or Update Sequence Diagram

Analyze the feature described below and produce a Mermaid sequence diagram showing
the key interactions between components.

## Instructions

1. Read the relevant source files for the feature.
2. Identify the primary actors (User, Frontend, API, Database, External Services).
3. Map the request/response flow.
4. Generate a Mermaid `sequenceDiagram` with:
   - Clear participant labels
   - Numbered or labeled interactions
   - Alt/opt blocks for conditional flows
   - Notes for important business rules

## Output

Place the diagram in `.github/docs/features/<feature-name>/sequence-diagram.md`.

## Feature to Diagram

{input}
