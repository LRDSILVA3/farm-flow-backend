# Architectural Context - FarmFlow Backend

## Overview
**FarmFlow (Preciza CRM)** is an agricultural services & precision farming management platform. The backend exposes a REST API built with Express and TypeORM backed by PostgreSQL, paired with the `farm-flow-frontend` React/Vite SPA.

## Tech Stack
- **Runtime & Language**: Node.js, TypeScript (`tsconfig-paths`)
- **Framework**: Express + `express-async-errors`
- **ORM & Database**: TypeORM (`0.2.x`) + PostgreSQL (`pg`)
- **Auth & Security**: JWT (`jsonwebtoken`), `bcryptjs`, RBAC middleware (`ensureAuthenticated`, `ensureActiveUser`, `ensurePermission`)
- **Testing**: Vitest (`npm run test`, `npm run test:coverage`)

## Directory Structure (`src/`)
- `src/modules/`: Feature modules organized by domain (`controllers/`, `routes/`, `services/`, `typeorm/entities/`, `typeorm/repositories/`):
  - `analyses`: Laboratory analyses (`Analysis`) & TrackMaker sample label batches (`SampleLabelBatch`)
  - `audit`: Immutable audit trail (`AuditLog`, `AuditLogService.ts`)
  - `budget`: Agronomic budget calculation engines (`budget.xlsm` parity)
  - `clients`: Rural producers / clients (`Client`)
  - `collaborators`: Field operators & laboratories (`Collaborator`)
  - `cost-variables`: Dynamic pricing/cost parameters (`CostVariable`)
  - `dashboard`: Aggregated KPIs & metrics
  - `equipment`: Vehicles, machinery & tools (`Equipment`)
  - `farms`: Properties (`Farm`) and plots (`Plot`) with `responsible_name` / `responsible_cpf`
  - `financial`: Cash flow transactions (`FinancialTransaction`)
  - `orders`: Service & product orders (`Order`), execution tracking, planned schedules & payment schedules
  - `person`: Legacy/base person entities (`tb_person`, `tb_address`, `tb_city`, `tb_state`)
  - `products` & `sales` & `sales-products`: Inventory, stock movements (`StockMovement`), and product sales (`Sale`, `SalesProduct`)
  - `services`: Service catalog (`Service`, `ServiceGroup`, `ServiceProduct`)
  - `user` & `user-position`: Authentication (`sessions`), users (`User` with `permissions` JSONB & `status`), and positions (`UserPosition`)
- `src/shared/`:
  - `errors/AppError.ts`: Standardized HTTP error handler
  - `http/`: Express server (`server.ts`) & middlewares
  - `typeorm/migrations/`: Ordered TypeORM schema migrations

## Budget Calculation Engines (`budget.xlsm`)
All 9 Excel calculation services are implemented with unit test coverage:
1. `ConferenciaService` — Soil sampling / conference
2. `FoliarService` — Foliar sampling by point and alqueire
3. `CompactionService` — Soil compaction
4. `DroneMappingService` — Aerial drone mapping
5. `ATVService` — Terrestrial ATV application
6. `SoilSamplingService` — Precision agriculture soil sampling (grids, custom analysis overrides `customNumCompleta`, `customNumMacro`, `customNum20_40cm`, `customNumFisicas`)
7. `DroneSprayingService` — Drone spraying
8. `EqualizaService` — Multi-year contract equalization
9. `BiologicalProductsService` — Biological products with Lallemand anticipation curve

## API Endpoints Catalog (`src/shared/http/routes/index.ts`)
| Prefix | Module / Purpose |
| :--- | :--- |
| `/sessions` | Authentication & current user profile (`/sessions/me`) |
| `/users`, `/positions` | User management (RBAC `permissions`) & job positions |
| `/clients` | Rural producers / clients CRUD |
| `/farms` | Farms & plots (`plots` sub-resources, `responsible_name`) |
| `/orders` | Service/product orders, executions, schedules & payment schedules |
| `/budget` | Agronomic budget calculation endpoints (`budget.xlsm`) |
| `/analyses` | Laboratory analyses CRUD & partial/batch imports |
| `/sample-label-batches` | TrackMaker sample labels persistence (emitted & pending points) |
| `/products`, `/sales` | Inventory, stock movements & product sales |
| `/services`, `/service-groups` | Service catalog & service groupings |
| `/cost-variables` | Dynamic pricing parameters (`cost_variables`) |
| `/equipment`, `/collaborators` | Machinery/vehicles & field operators/laboratories |
| `/financial` | Cash flow transactions & order settlements |
| `/dashboard` | Aggregated operational and financial KPIs |
| `/audit-logs` | Immutable system audit trail (`LOGIN`, `CREATE`, `UPDATE`, `DELETE`) |

## Core Entities & Key Columns (`snake_case` in DB/TypeORM)
| Entity (`Table`) | Key Columns & Notes |
| :--- | :--- |
| `Order` (`orders`) | `client_id`, `farm_id`, `type`, `service_name`, `products_data` (jsonb), `area`, `value`, `status`, `payment`, `executions` (jsonb), `schedules` (jsonb), `payment_schedules` (jsonb), `plots` (jsonb), `executed_area`, `executed_samples`, `total_samples`, `paid_amount`, `responsible_name` |
| `Farm` (`farms`) | `client_id`, `client` (eager), `plots` (eager), `name`, `area`, `city`, `state`, `lot`, `registration`, `responsible_name`, `responsible_cpf` |
| `Plot` (`plots`) | `farm_id`, `name`, `area`, `city`, `state`, `lot`, `registration`, `responsible_name`, `responsible_cpf` |
| `Analysis` (`analyses`) | `order_id`, `farm_id`, `plot_id`, `type`, `material` (`Solo` default), `status`, `results` (jsonb), `date`, `lab_os_number`, `receipt_date`, `completion_date` |
| `SampleLabelBatch` (`sample_label_batches`) | `farm_id`, `plot_id`, `order_id`, `client_name`, `farm_name`, `plot_name`, `responsible_name`, `responsible_cpf`, `samples` (jsonb), `pending_samples` (jsonb), `emitted_count`, `pending_count` |

## Local Environment
- **API Server**: `http://localhost:3333` (`npm run dev`)
- **Database**: PostgreSQL in Docker (`medlog-backend-pg_database-1`), database `farmflow` (`ormconfig.json` / `.env`)
