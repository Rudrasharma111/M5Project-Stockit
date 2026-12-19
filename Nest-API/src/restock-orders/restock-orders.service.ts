import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Item } from '../items/item.entity';
import {
  StockLedgerEntry,
  StockMovementType,
} from '../stock-ledger/stock-ledger.entity';
import {
  CreateRestockOrderDto,
  UpdateRestockStatusDto,
} from './restock-order.dto';
import { RestockOrder, RestockStatus } from './restock-order.entity';

const ALLOWED_TRANSITIONS: Record<RestockStatus, RestockStatus[]> = {
  [RestockStatus.REQUESTED]: [RestockStatus.APPROVED],
  [RestockStatus.APPROVED]: [RestockStatus.REQUESTED, RestockStatus.ORDERED],
  [RestockStatus.ORDERED]: [RestockStatus.APPROVED, RestockStatus.RECEIVED],
  [RestockStatus.RECEIVED]: [],
};

@Injectable()
export class RestockOrdersService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(RestockOrder)
    private readonly orderRepo: Repository<RestockOrder>,
    @InjectRepository(Item)
    private readonly itemRepo: Repository<Item>,
  ) {}

  async create(
    dto: CreateRestockOrderDto,
    userId: number,
  ): Promise<RestockOrder> {
    const item = await this.itemRepo.findOne({ where: { id: dto.itemId } });
    if (!item) {
      throw new NotFoundException(`Item with ID ${dto.itemId} not found`);
    }

    const order = this.orderRepo.create({
      itemId: item.id,
      itemName: item.name,
      requestedQty: dto.requestedQty,
      status: RestockStatus.REQUESTED,
      supplierName: dto.supplierName?.trim() || null,
      note: dto.note?.trim() || null,
      requestedBy: userId,
    });

    return this.orderRepo.save(order);
  }

  async findAll(status?: RestockStatus, limit = 100): Promise<RestockOrder[]> {
    const safeLimit = Math.min(500, Math.max(1, limit || 100));
    return this.orderRepo.find({
      where: status ? { status } : {},
      order: { createdAt: 'DESC', id: 'DESC' },
      take: safeLimit,
    });
  }

  async findOne(id: number): Promise<RestockOrder> {
    const order = await this.orderRepo.findOne({ where: { id } });
    if (!order) {
      throw new NotFoundException(`Restock order with ID ${id} not found`);
    }
    return order;
  }

  async updateStatus(id: number, dto: UpdateRestockStatusDto, userId: number) {
    return this.dataSource.transaction(async (manager) => {
      const order = await manager.findOne(RestockOrder, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });

      if (!order) {
        throw new NotFoundException(`Restock order with ID ${id} not found`);
      }

      if (order.status === dto.status) {
        return {
          order,
          stockUpdated: false,
          updatedQuantity: null,
          ledgerEntry: null,
        };
      }

      const allowed = ALLOWED_TRANSITIONS[order.status];
      if (!allowed.includes(dto.status)) {
        throw new BadRequestException(
          `Cannot move restock order from ${order.status} to ${dto.status}`,
        );
      }

      order.status = dto.status;
      if (dto.note !== undefined) {
        order.note = dto.note.trim() || null;
      }

      if (dto.status === RestockStatus.RECEIVED) {
        const item = await manager.findOne(Item, {
          where: { id: order.itemId },
          lock: { mode: 'pessimistic_write' },
        });

        if (!item) {
          throw new NotFoundException(`Item with ID ${order.itemId} not found`);
        }

        item.quantity += order.requestedQty;
        await manager.save(Item, item);

        const ledgerEntry = manager.create(StockLedgerEntry, {
          itemId: item.id,
          itemName: item.name,
          type: StockMovementType.IN,
          quantity: order.requestedQty,
          note: dto.note?.trim() || `Restock order #${order.id} received`,
          performedBy: userId,
        });

        const savedEntry = await manager.save(StockLedgerEntry, ledgerEntry);
        const savedOrder = await manager.save(RestockOrder, order);

        return {
          order: savedOrder,
          stockUpdated: true,
          updatedQuantity: item.quantity,
          ledgerEntry: savedEntry,
        };
      }

      const savedOrder = await manager.save(RestockOrder, order);
      return {
        order: savedOrder,
        stockUpdated: false,
        updatedQuantity: null,
        ledgerEntry: null,
      };
    });
  }

  async remove(id: number): Promise<{ deleted: true; id: number }> {
    const order = await this.findOne(id);
    if (order.status === RestockStatus.RECEIVED) {
      throw new BadRequestException(
        'Cannot delete a restock order that has already been received',
      );
    }
    await this.orderRepo.remove(order);
    return { deleted: true, id };
  }
}