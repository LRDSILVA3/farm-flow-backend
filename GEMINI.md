# GEMINI.md - FarmFlow Backend (Preciza CRM)

## 📋 Project Status & Tasks
- **Current Board**: [.gemini/tasks/BOARD.md](.gemini/tasks/BOARD.md)
- **Architecture Context**: [.gemini/context/ARCHITECTURE.md](.gemini/context/ARCHITECTURE.md)
- **Business Rules**: [.gemini/context/BUSINESS_RULES.md](.gemini/context/BUSINESS_RULES.md)
- **Active Handoff**: [.gemini/context/HANDOFF.md](.gemini/context/HANDOFF.md)

## 🛠️ Engineering Rules & Mandates
- **Core Rules**: [.gemini/rules/ENGINEERING.md](.gemini/rules/ENGINEERING.md)
- **Tech Stack**: Node.js, TypeScript, Express, TypeORM, PostgreSQL, Vitest.

## ⚙️ Development Workflows

### 1. Research & Strategy
- Search the codebase using `rg` / `Select-String` before modifying entities, services, or routes.
- **Zero Wheel Reinvention**: Reuse existing repositories, TypeORM entities, `AppError`, `ensureAuthenticated`, `ensurePermission`, and `recordAudit` (`AuditLogService.ts`) instead of creating parallel patterns.
- Check `ENGINEERING.md` and `BUSINESS_RULES.md` before proposing schema or calculation changes.

### 2. Execution & Validation
- **Autonomous Execution**: Execute all requested code and architecture tasks autonomously.
- **Git Commit & Push (STRICT MANDATE)**: **ONLY commit and push to git when EXPLICITLY requested by the user.** NEVER commit automatically on your own without direct user instruction. When requested, use concise English Conventional Commits without any co-author or AI signatures (`Lucas Silva <rm.pessoal13@gmail.com>`).
- Implement surgical changes.
- Always add/update Vitest unit tests when modifying calculation engines (`budget`, `orders`) or core services.
- Run `npm run test` and `npx tsc --noEmit` before committing when requested.

### 3. Reporting
- Update `.gemini/tasks/BOARD.md` after completing a task.
- Document architectural shifts in `.gemini/context/ARCHITECTURE.md` and operational snapshots in `.gemini/context/HANDOFF.md`.
- Keep `.gemini/rules/` and `.gemini/skills/` synchronized with `.agents/rules/` and `.agents/skills/` whenever edited.

## 📂 Structure Overview
- `.gemini/tasks/`: Granular task tracking (`BOARD.md`).
- `.gemini/rules/`: Engineering and security mandates (`ENGINEERING.md`).
- `.gemini/context/`: Architecture, business rules, and session handoffs.
- `.gemini/skills/`: Project-specific AI skills (`farm-flow-domain`, `farm-flow-standards`).
- `.agents/`: Auto-discovered rules and skills for Antigravity IDE.

---
*This file is a foundational mandate for Gemini CLI / Antigravity and takes precedence over general defaults.*
