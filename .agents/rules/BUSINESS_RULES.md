# Regras de Negócio Oficiais - FarmFlow (Preciza CRM)

> **DOCUMENTO CANÔNICO PARA AGENTES DE IA (GEMINI / ANTIGRAVITY)**  
> Este documento consolida as regras de negócio, fluxos de cálculo, hierarquias e invariantes do sistema **FarmFlow**.  
> **Mandato Obrigatório**: Consulte este documento antes de propor ou alterar qualquer lógica de negócio no backend ou frontend.

---

## 🌾 1. Unidades Agronômicas & Cadastros Base
- **Conversão Hectare / Alqueire Paulista**: `1 alq = 2,42 ha`.
- **Precisão Decimal**: Áreas (ha e alq), quantidades e valores monetários devem preservar exatamente 2 casas decimais nas exibições e validações.
- **Clientes (`clients`)**: Apenas `Nome` é obrigatório no cadastro rápido; demais campos (CPF, e-mail, telefone, endereço, CAD/PRO) são opcionais.
- **Fazendas (`farms`) e Talhões (`plots`)**:
  - Possuem campos opcionais de responsável: `responsible_name` e `responsible_cpf`.
  - Lote (`lot`), matrícula (`registration`) e contato são opcionais.

---

## 🏷️ 2. Etiquetas TrackMaker (`SampleLabelsDialog` & `sample_label_batches`)
- **Regra de Prioridade do Nome na Etiqueta (Imutável)**:
  1. **1º — Responsável pelo Talhão** (`selectedPlot.responsible_name`)
  2. **2º — Responsável pela Fazenda** (`selectedFarm.responsible_name`)
  3. **3º — Nome do Cliente / Produtor** (`selectedFarm.client.name` ou `clients` / `initialClientName`)
  - O campo "Nome na Etiqueta" permanece editável manualmente pelo usuário, mas a pré-seleção automática segue estritamente essa cascata.
- **Persistência de Pontos**: Pontos emitidos (`samples`) e pendentes (`pending_samples`) são salvos automaticamente no backend (`/sample-label-batches`) e restaurados ao reabrir o lote da fazenda/talhão.

---

## 🧮 3. Motores de Orçamento (`budget.xlsm`) & Pedidos (`orders`)
- **9 Serviços Oficiais**:

| Serviço | Formulário Frontend (`orders/`) | Serviço Backend (`budget/services/`) |
| :--- | :--- | :--- |
| **Amostragem de Solo (AP)** | `SoilSamplingServiceForm.tsx` | `SoilSamplingService.ts` |
| **Conferência** | `ConferenciaServiceForm.tsx` | `ConferenciaService.ts` |
| **Coleta Foliar** | `FoliarServiceForm.tsx` | `FoliarService.ts` |
| **Compactação de Solo** | `CompactionServiceForm.tsx` | `CompactionService.ts` |
| **Mapeamento por Drone** | `DroneMappingServiceForm.tsx` | `DroneMappingService.ts` |
| **Pulverização com Drone** | `DroneSprayingServiceForm.tsx` | `DroneSprayingService.ts` |
| **Aplicação Terrestre (ATV)** | `ATVServiceForm.tsx` | `ATVService.ts` |
| **Equaliza (Plurianual)** | `EqualizaServiceForm.tsx` | `EqualizaService.ts` |
| **Produtos Biológicos** | `ProductOrderForm.tsx` | `BiologicalProductsService.ts` |

*(Além dos 9 serviços da planilha, `ProductOrderForm.tsx` também atende **Venda de Produtos**.)*
- **Vencimento do Serviço & Recálculo de Preço**:
  - O valor do pedido respeita dinamicamente o prazo entre a data base e o **Vencimento do Serviço** (e cronograma de pagamento previsto).
  - Ao limpar a data de vencimento do serviço nos formulários, o cálculo utiliza `new Date()` como referência padrão (nunca congela o valor anterior).
- **Gabarito de Análises (AP / `SoilSamplingService`)**:
  - Permite edição manual das quantidades (`customNumCompleta`, `customNumMacro`, `customNum20_40cm`, `customNumFisicas`), recalculando o valor total do pedido no backend e frontend.
  - Regra da planilha (`B22 = B6 - B21`): reduzir Completa aumenta Macro Simples automaticamente; a soma não excede o total de pontos.
- **Agendas Previstas**:
  - Todos os serviços suportam **Agenda Prevista** (execução em campo por talhão) e **Agenda de Pagamento Prevista** sincronizada com o vencimento do serviço.

---

## 📅 4. Agenda, Execuções Parciais & Conclusão Financeira
- **Visão Padrão da Agenda**: Agrupada por talhão/área (`viewMode = 'plots'`) para controle operacional diário.
- **Execução em Campo**:
  - Permite apontamento **Total** ou **Parcial** por talhão, com rateio entre múltiplos operadores e equipamentos.
  - Concluir 100% da execução em campo **não** envia automaticamente ao financeiro; o operador/gestor aciona **"Concluir"** para enviar ao módulo financeiro (integral ou parcial).

---

## 🔬 5. Análises Laboratoriais (`analyses`)
- **Tipos Oficiais**: `MACRO`, `MACRO+S`, `MACRO+S+P_REM`, `ANALISE DE FOLIAR`, `BIOAS`, `FISICA`.
- **Envio Parcial pela Agenda**:
  - Ao clicar no botão de análise na Agenda, o modal abre primeiro no **detalhamento das remessas já enviadas** (com métricas Contratadas / Enviadas Lab / Saldo a Enviar / Remessas) e botão para **Incluir Novas Análises**.
- **Tabela de Análises (`AnalysisPage`)**: Material (`Solo`, `Foliar`, `Biológico`, `Físico`, `Outro`) é exibido junto com o Tipo de Análise na coluna `Tipo / Material`.

---

## 📦 6. Produtos & Estoque (`products` & `stock_movements`)
- **Movimentação Rastreável**: Entradas, saídas e ajustes registram histórico em `stock_movements`.
- **Padrão de Inputs**: Campos monetários usam máscara BRL (`[ R$ | 0,00 ]`) e quantidades usam `<DecimalInput />`.

---

## 🔐 7. Segurança, RBAC & Auditoria (`audit_logs`)
- **Permissões (`users.permissions` JSONB)**: Rotas protegidas por `ensureAuthenticated`, `ensureActiveUser` e `ensurePermission('<modulo>')`. Usuários com status `Inativo` são bloqueados no login e middleware.
- **Auditoria Imutável**: Operações de `LOGIN`, `CREATE`, `UPDATE` (com diff `Antes → Depois`) e `DELETE` são gravadas via `recordAudit` em `audit_logs`.
