---
name: farm-flow-domain
description: >-
  Domain and business rules cheatsheet for FarmFlow (Preciza CRM) backend. Use whenever implementing or debugging orders, budget calculations (budget.xlsm), schedules, lab analyses, TrackMaker label batches, farms/plots hierarchy, or RBAC/audit logs.
---

# FarmFlow Backend Domain & Business Rules

1. **Agronomic Units**: `1 alqueire = 2.42 hectares`. Keep 2 decimal places for areas and BRL amounts.
2. **Budget Engines (`src/modules/budget/`)**: 9 services matching `budget.xlsm` (`ConferenciaService`, `FoliarService`, `CompactionService`, `DroneMappingService`, `ATVService`, `SoilSamplingService`, `DroneSprayingService`, `EqualizaService`, `BiologicalProductsService`). `SoilSamplingService` supports custom analysis overrides (`customNumCompleta`, `customNumMacro`, `customNum20_40cm`, `customNumFisicas`).
3. **Responsible Hierarchy**: TrackMaker label batches & farms/plots follow: `Plot.responsible_name` -> `Farm.responsible_name` -> `Client.name`.
4. **Orders & Financial Separation**: Field execution completion (`100%`) does NOT auto-send orders to financial; explicit completion triggers financial records.
5. **Security & Audit**: All routes use `ensureAuthenticated`, `ensureActiveUser`, and `ensurePermission`. Mutations call `recordAudit` (`AuditLogService.ts`).
