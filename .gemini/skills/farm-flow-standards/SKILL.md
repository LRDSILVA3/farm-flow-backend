---
name: farm-flow-standards
description: >-
  Backend engineering standards for FarmFlow (Express, TypeORM, PostgreSQL, Vitest). Use when creating entities, migrations, controllers, services, or running tests.
---

# FarmFlow Backend Engineering Standards

- **Controllers**: Thin handlers delegating to services, throwing `AppError`, and logging via `recordAudit`.
- **TypeORM**: Entities in `src/modules/<mod>/typeorm/entities/`, repositories in `typeorm/repositories/`, migrations in `src/shared/typeorm/migrations/`.
- **Testing**: Vitest (`npm run test`) using AAA pattern and English `it('should ...')` descriptions.
- **Git Mandate**: Only commit/push when explicitly requested by the user. English Conventional Commits, no AI signatures.
