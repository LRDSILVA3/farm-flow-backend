# Engineering Rules - FarmFlow Backend

## Tech Stack & Architecture
- **Runtime**: Node.js + TypeScript (`tsconfig-paths` with `@modules/*`, `@shared/*`, `@config/*`).
- **Web Framework**: Express + `express-async-errors`.
- **ORM**: TypeORM (`getCustomRepository` / `getRepository`), migrations in `src/shared/typeorm/migrations/`.
- **Error Handling**: Always throw `AppError(message, statusCode)` from `@shared/errors/AppError`.

## Code Standards
- **Naming**: `PascalCase` for classes, entities, interfaces, and service files (`CreateOrderService.ts`); `camelCase` for variables, methods, and functions; `UPPER_SNAKE_CASE` for global constants.
- **Typing**: Strict TypeScript. Avoid `any` whenever an entity or DTO interface exists.
- **Single Responsibility**: Keep controllers thin (parse request, call service, call `recordAudit`, return JSON) and business logic inside services.
- **Early Return**: Prefer guard clauses over deep `if/else` nesting.

## Database, Migrations & Audit Mandates
- **Migrations**: Never alter database tables manually without creating a corresponding TypeORM migration in `src/shared/typeorm/migrations/`.
- **Audit Trail**: Every `CREATE`, `UPDATE`, and `DELETE` controller action in core modules MUST record an entry via `recordAudit` (`@modules/audit/services/AuditLogService`).
- **RBAC**: Protect all module routes with `ensureAuthenticated`, `ensureActiveUser`, and `ensurePermission('<module>')`.

## Testing
- **Framework**: Vitest (`npm run test`).
- **Pattern**: AAA (Arrange, Act, Assert) with descriptive English test descriptions (`it('should calculate...')`).
- **Budget Parity**: Any change to `src/modules/budget/` services must preserve 100% parity with `budget.xlsm` and pass all unit tests.

## Git Workflow & Commits (STRICT MANDATE)
- **Trigger**: **ONLY commit and push to git when EXPLICITLY requested by the user.** NEVER commit automatically on your own.
- **Language**: Commit messages MUST ALWAYS be written in **English**.
- **Format**: Conventional Commits (`feat:`, `fix:`, `chore:`, `refactor:`, `docs:`).
- **Author Identity**: `Lucas Silva <rm.pessoal13@gmail.com>`.
- **No Signatures**: NEVER include `Co-authored-by` lines or AI assistant signatures in commits.
