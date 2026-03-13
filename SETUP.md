# 2026 Template — Setup Checklist

Use this checklist when creating a new project from this template.

## Step 0: Initialize Your Project

```bash
# Clone the template
git clone https://github.com/<your-org>/2026-template.git my-project
cd my-project

# Create your own repo on GitHub first, then:
./bin/init.sh my-project --remote git@github.com:your-org/my-project.git
```

This replaces all template references, wipes git history, creates a fresh repo,
commits, and pushes. Run `./bin/init.sh --help` for all options.

After init, the `bin/` directory self-deletes. Everything below is manual customization.

## Required Customization

- [ ] **Rename the project** — Update `README.md` title and description.
- [ ] **Set your architecture** — Replace the template architecture section in `.github/copilot-instructions.md` with your actual project structure (apps, packages, services).
- [ ] **Define your scripts** — Replace the `Critical Workflows` section in `.github/copilot-instructions.md` with your real build/test/dev/lint commands.
- [ ] **Configure MCP servers** — Edit `.vscode/mcp.json`:
  - [ ] Uncomment the MCP servers you need.
  - [ ] Add API keys for Brave Search, Exa, Tavily, Snyk, etc.
  - [ ] Remove servers you won't use.
- [ ] **Add stack-specific instruction files** — Create `.github/instructions/<framework>.instructions.md` for your frameworks (React, NestJS, Django, Go, etc.).
- [ ] **Set your debug config** — Update `.vscode/launch.json` with your actual debug configurations.

## Recommended Customization

- [ ] **Adjust model assignments** — If you have budget constraints or model preferences, edit the `model:` field in each `.github/agents/*.agent.md` file. Keep the cross-family diversity principle: no model should review its own output.
- [ ] **Add domain-specific MCP servers** — If your project involves specific domains (fintech, healthcare, infrastructure), enable the relevant MCP servers in `.vscode/mcp.json`.
- [ ] **Customize the PR template** — Edit `.github/PULL_REQUEST_TEMPLATE.md` to match your team's review checklist.
- [ ] **Configure CI** — Rename and customize `.github/workflows/ci.yml.template` for your CI/CD platform.
- [ ] **Set up editor config** — Review `.editorconfig` and adjust indent style/size for your team's preferences.
- [ ] **Review instruction files** — Read through all `.github/instructions/*.instructions.md` files and adjust rules to match your team's standards.

## Optional

- [ ] **Add team-specific agents** — Create new agents in `.github/agents/` for specialized roles (e.g., database migration agent, API design agent).
- [ ] **Add prompt templates** — Create `.github/prompts/*.prompt.md` for recurring tasks your team performs.
- [ ] **Set up debt tracking** — Review `.github/docs/debt/README.md` and customize the debt template for your project.
- [ ] **Configure extensions** — Update `.vscode/extensions.json` with language/framework-specific VS Code extensions.

## Verification

After setup, verify the template works:

1. Open the project in VS Code.
2. Open Copilot Chat and type `@orchestrator list available agents`.
3. Verify all agents respond with their roles.
4. Try a simple task: `@orchestrator add a hello world endpoint` (or equivalent for your stack).
5. Confirm the pipeline runs: Planner → Developer → Reviewer → Commit → PR.
