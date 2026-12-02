import { getCustomRepository, getRepository } from 'typeorm';
import { OrdersRepository } from '../typeorm/repositories/OrdersRepository';
import Order from '../typeorm/entities/Order';
import Farm from '../../farms/typeorm/entities/Farm';
import AppError from '@shared/errors/AppError';

export class OrdersService {
  public async list(): Promise<Order[]> {
    const repo = getCustomRepository(OrdersRepository);
    return repo.find({ relations: ['client', 'farm'], order: { created_at: 'DESC' } });
  }

  public async create(data: Partial<Order>): Promise<Order> {
    if (!data.client_id || data.client_id.trim() === '') {
      throw new AppError('O cliente é obrigatório para cadastrar o pedido.', 400);
    }
    const isProductOrder = data.type === 'Produto' || data.service_name === 'Venda de Produtos';
    const numArea = Number(data.area || 0);
    if (!isProductOrder && (!numArea || numArea <= 0)) {
      throw new AppError('A área deve ser informada e maior que zero.', 400);
    }

    const orderValue = Number(data.value ?? (data as any).total_amount ?? 0);
    if (!orderValue || orderValue <= 0) {
      throw new AppError('O valor total do pedido deve ser maior que zero.', 400);
    }

    if (data.farm_id) {
      const farmRepo = getRepository(Farm);
      const farm = await farmRepo.findOne({ where: { id: data.farm_id } });
      if (farm && farm.client_id && farm.client_id !== data.client_id) {
        throw new AppError('A fazenda selecionada não pertence ao cliente informado.', 400);
      }
    }

    const repo = getCustomRepository(OrdersRepository);
    const order = repo.create({
      ...data,
      area: isProductOrder ? (numArea || 0) : numArea,
    });
    await repo.save(order);
    return order;
  }

  public async update(id: string, data: Partial<Order>): Promise<Order> {
    const repo = getCustomRepository(OrdersRepository);
    const order = await repo.findOne(id);
    if (!order) throw new AppError('Order not found', 404);

    const isPending =
      order.status === 'Pendente' ||
      order.status === 'pending' ||
      order.status === 'Aguardando' ||
      order.status === 'Aguardando Aprovação';

    const isApproving =
      data.status &&
      (data.status === 'Aprovado' ||
        data.status === 'approved' ||
        data.status === 'Em Andamento' ||
        data.status === 'Concluído');

    const isOrderFormUpdate = Boolean(
      data.clientId ||
      (data as any).client_id ||
      data.farmId ||
      (data as any).farm_id ||
      (data as any).serviceName ||
      data.type
    );

    if (isPending && !isApproving && !isOrderFormUpdate) {
      // Bloqueia adição de agendamentos em pedidos pendentes de aprovação
      const prevSchedules = Array.isArray(order.schedules) ? order.schedules : [];
      const nextSchedules = Array.isArray(data.schedules) ? data.schedules : null;
      if (nextSchedules && nextSchedules.length > prevSchedules.length) {
        throw new AppError(
          'O pedido não pode ser agendado pois está aguardando aprovação. Aprove o pedido antes de definir agendamentos.',
          400,
        );
      }

      // Bloqueia adição de execuções ou avanço de área executada em pedidos pendentes de aprovação
      const prevExecutions = Array.isArray(order.executions) ? order.executions : [];
      const nextExecutions = Array.isArray(data.executions) ? data.executions : null;
      const nextExecutedArea = Number(data.executed_area || 0);
      const prevExecutedArea = Number(order.executed_area || 0);
      const nextExecutedSamples = Number(data.executed_samples || 0);
      const prevExecutedSamples = Number(order.executed_samples || 0);

      if (
        (nextExecutions && nextExecutions.length > prevExecutions.length) ||
        nextExecutedArea > prevExecutedArea ||
        nextExecutedSamples > prevExecutedSamples
      ) {
        throw new AppError(
          'O pedido não pode ser executado pois está aguardando aprovação. Aprove o pedido antes de registrar execuções.',
          400,
        );
      }
    }

    if (!isPending) {
      // Bloqueia edição dos dados do pedido após aprovação (comparação normalizada para evitar falsos positivos de "100" vs "100.00" ou null vs "")
      const normStr = (v: any) => (v === null || v === undefined ? '' : String(v).trim());
      const numDiff = (a: any, b: any) => {
        const na = Number(a || 0);
        const nb = Number(b || 0);
        if (isNaN(na) || isNaN(nb)) return normStr(a) !== normStr(b);
        return Math.abs(na - nb) > 0.009;
      };
      const normArr = (v: any) => JSON.stringify(Array.isArray(v) ? v : []);

      const isEditingContract =
        (data.client_id !== undefined && normStr(data.client_id) !== normStr(order.client_id)) ||
        (data.farm_id !== undefined && normStr(data.farm_id) !== normStr(order.farm_id)) ||
        (data.service_name !== undefined && normStr(data.service_name) !== normStr(order.service_name)) ||
        (data.type !== undefined && normStr(data.type) !== normStr(order.type)) ||
        (data.service_group !== undefined && normStr(data.service_group) !== normStr(order.service_group)) ||
        (data.area !== undefined && numDiff(data.area, order.area)) ||
        (data.value !== undefined && numDiff(data.value, order.value)) ||
        (data.sampling_grid_ha !== undefined && numDiff(data.sampling_grid_ha, (order as any).sampling_grid_ha)) ||
        (data.depth !== undefined && normStr(data.depth) !== normStr((order as any).depth)) ||
        (data.products_data !== undefined && normArr(data.products_data) !== normArr(order.products_data)) ||
        (data.plots_data !== undefined && normArr(data.plots_data) !== normArr((order as any).plots_data));

      if (isEditingContract) {
        const justification =
          (typeof data.financial_notes === 'string' && data.financial_notes.trim()) ||
          (typeof (data as any).reason === 'string' && (data as any).reason.trim()) ||
          (typeof (data as any).justification === 'string' && (data as any).justification.trim()) ||
          (data.status === 'Concluído' ? 'Ajuste de fechamento operacional' : '');

        if (!justification) {
          throw new AppError(
            'Depois de aprovado, o pedido não pode ser editado.',
            400,
          );
        }

        // Armazena a versão anterior no histórico de versões do pedido
        const prevVersionNumber = Number(order.version || 1);
        const snapshot = {
          version: prevVersionNumber,
          created_at: new Date().toISOString(),
          value: Number(order.value || 0),
          area: Number(order.area || 0),
          status: order.status,
          service_name: order.service_name,
          service_group: order.service_group,
          type: order.type,
          executed_area: Number(order.executed_area || 0),
          executed_samples: Number(order.executed_samples || 0),
          total_samples: Number(order.total_samples || 0),
          products_data: order.products_data,
          plots: order.plots,
          financial_notes: order.financial_notes,
          reason: justification,
        };

        const existingVersions = Array.isArray(order.versions) ? order.versions : [];
        order.versions = [...existingVersions, snapshot];
        order.version = prevVersionNumber + 1;
      }
    }

    Object.assign(order, data);
    await repo.save(order);
    return order;
  }

  public async delete(id: string): Promise<void> {
    const repo = getCustomRepository(OrdersRepository);
    const order = await repo.findOne(id);
    if (!order) throw new AppError('Order not found', 404);
    await repo.remove(order);
  }
}
