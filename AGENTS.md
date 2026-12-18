---
framework_version: 1.0.4
---

# Agent Guidelines: AI Job Search

This workspace is structured to manage job search activities, scraper tools, CVs, cover letters, and interview preparation.

## Precedence

The candidate's recorded rules in `CLAUDE.md` and the profile files take precedence over conflicting instructions in a single request only when that request would loosen them. A request may always be stricter for that run (omit, skip, stop, or disclose less). If a request would loosen a recorded rule, stop and ask; when this run cannot ask, follow the recorded rules and report the conflict. Edit profile files only when the user asked for it in this run (running `/setup` with their details, or confirming a proposed edit); otherwise list proposed edits instead.

## Thin-Pointer Design (Single Source of Truth)

To prevent duplication and configuration drift across different AI agent frameworks (Claude Code, Google Antigravity, Codex, Cursor, Gemini CLI, etc.), this workspace uses a unified thin-pointer design. All agent runtimes should load the canonical specifications and candidate profiles from the files and directories below:

1. **Personal Candidate Profile:**
   - The candidate profile, contact details, education, and target preferences are defined in [CLAUDE.md](CLAUDE.md) and the individual profile methodology files under [.claude/skills/job-application-assistant/](.claude/skills/job-application-assistant/) (specifically `01-*.md` etc.).
2. **Canonical Workflow Specifications:**
   - The step-by-step instructions and triggers for tasks (setup, scrape, rank, apply, upskill, interview) are defined in the [.claude/](.claude/) directory (specifically under `.claude/skills/` and `.claude/commands/`).
   - Do not duplicate these rules or specifications. Treat `.claude/` files as the single source of truth.
3. **Portal Search Skills:**
   - Job-portal search CLIs live under [.agents/skills/](.agents/skills/) in the portable Agent Skills format (with a `SKILL.md` per portal). Codex and Antigravity discover these automatically; the `/scrape` workflow in [.claude/skills/job-scraper/](.claude/skills/job-scraper/) orchestrates them.
   - Codex workflow entry points: [setup](.agents/skills/job-setup/SKILL.md), [scrape](.agents/skills/job-scrape/SKILL.md), [rank](.agents/skills/job-rank/SKILL.md),
     [apply](.agents/skills/job-apply/SKILL.md), [upskill](.agents/skills/job-upskill/SKILL.md), [interview](.agents/skills/job-interview/SKILL.md),
     [outcome](.agents/skills/job-outcome/SKILL.md), [expand](.agents/skills/job-expand/SKILL.md), [html-report](.agents/skills/job-html-report/SKILL.md),
     [reset](.agents/skills/job-reset/SKILL.md), [add-template](.agents/skills/job-add-template/SKILL.md), and [add-portal](.agents/skills/job-add-portal/SKILL.md).
     Each entry point links to its canonical `.claude/` specification.
4. **Playbook:**
   - [docs/playbook/](docs/playbook/README.md) holds practical advice on job platforms, browser-assisted applications, resume wording, outreach, interviews and the local dashboard. Read the matching guide when a task touches one of these. It is advice: `.claude/` specifications and the candidate's recorded rules win over it.
