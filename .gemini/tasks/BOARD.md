# Project Task Board - FarmFlow Backend

## 🎯 Próximos Passos / Backlog
- [ ] **Manter cobertura de testes Vitest** ao adicionar novos endpoints ou ajustes nos motores de `budget/`.
- [ ] **Validar em ambiente local/homologação** novas migrations antes de deploy.

## ✅ Concluídos Recentemente

- [x] **Suporte a Quantidades Customizadas de Análises no `SoilSamplingService.ts`**:
  - Adicionado suporte a `customNumCompleta`, `customNumMacro`, `customNum20_40cm` e `customNumFisicas` no cálculo de orçamentos/pedidos de Amostragem de Solo (AP).
- [x] **Persistência de Lotes de Etiquetas TrackMaker (`sample_label_batches`)**:
  - Módulo `analyses` com rotas `sampleLabelBatches.routes.ts` armazenando amostras emitidas, pendentes, fazenda, talhão e responsável.
- [x] **Sincronização de Migrations TypeORM (29 migrations)**:
  - Execução integral das migrations no PostgreSQL local (`farmflow`), incluindo `orders` (`executions`, `schedules`, `payment_schedules`), `audit_logs` e `users` (`permissions`, `status`).
- [x] **RBAC Granular & Auditoria Global (`audit_logs`)**:
  - Proteção por `ensurePermission` e trilha de auditoria (`LOGIN`, `CREATE`, `UPDATE`, `DELETE`) nos controladores de clientes, fazendas, pedidos, produtos, finanças e usuários.
- [x] **Motores de Cálculo `budget.xlsm` (9 Serviços Oficiais)**:
  - Implementação e cobertura de testes unitários para todos os 9 serviços agronômicos.
