# 🚀 Documento de Handoff Técnico - FarmFlow Backend

**Data de Atualização**: 01/12/2026  
**Repositório**: `farm-flow-backend`  
**Stack**: Node.js, TypeScript, Express, TypeORM (`0.2.41`), PostgreSQL (Docker/PostGIS), Vitest.

---

## 📌 1. Ambiente Local Ativo
- **API Backend**: `http://localhost:3333` (`npm run dev` via `ts-node-dev`).
- **Banco de Dados**: Container Docker `medlog-backend-pg_database-1` (porta `5432`), database `farmflow`.
- **Frontend Parceiro**: `C:\Users\rmpes\Projects\farm-flow-frontend` (porta `8080`).

### Comandos Úteis
```powershell
# Subir API em desenvolvimento
npm run dev

# Executar migrations TypeORM
npm run typeorm:migrate

# Rodar suíte de testes
npm run test

# Verificar tipagem TypeScript
npx tsc --noEmit

# Consultar PostgreSQL local no container Docker (database: farmflow)
docker exec medlog-backend-pg_database-1 psql -U postgres -d farmflow -c "\dt"
```

---

## 🛠️ 2. Alterações & Estado Recente
- **29 migrations executadas** no PostgreSQL local (`farmflow`), incluindo `sample_label_batches`, `audit_logs`, `orders` (`executions`, `schedules`, `payment_schedules`) e `users` (`permissions`, `status`).
- **`SoilSamplingService.ts`**: Suporte completo a quantidades customizadas (`customNumCompleta`, `customNumMacro`, `customNum20_40cm`, `customNumFisicas`) no cálculo do pedido.
- **`FarmsService.ts`**: Retorna `relations: ['plots', 'client']` para garantir que o frontend tenha acesso imediato ao cliente e aos responsáveis da fazenda e de cada talhão.
- **Working Tree**: Limpo na branch `main`.
