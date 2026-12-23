import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, FindOptionsWhere, Repository } from 'typeorm';
import { AuthUser } from '../auth/jwt.strategy';
import { Item } from '../items/item.entity';
import { CreateStockLedgerDto } from './create-stock-ledger.dto';
import {
  StockLedgerEntry,
  StockMovementType,
} from './stock-ledger.entity';

@Injectable()
export class StockLedgerService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(StockLedgerEntry)
    private readonly ledgerRepo: Repository<StockLedgerEntry>,
  ) {}

  async recordMovement(dto: CreateStockLedgerDto, userId: number, role: string) {
    const isStockIn = dto.type === StockMovementType.IN;

    if (isStockIn && role !== 'admin' && role !== 'inventory_manager') {
      throw new ForbiddenException(
        'Only admin or inventory manager can add stock',
      );
    }

    return this.dataSource.transaction(async (manager) => {
      const item = await manager.findOne(Item, {
        where: { id: dto.itemId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!item) {
        throw new NotFoundException(`Item with ID ${dto.itemId} not found`);
      }

      if (!isStockIn && item.quantity < dto.quantity) {
        throw new BadRequestException(
          `Insufficient stock for "${item.name}". Available: ${item.quantity}, requested: ${dto.quantity}`,
        );
      }

      item.quantity += isStockIn ? dto.quantity : -dto.quantity;
      await manager.save(Item, item);

      const entry = manager.create(StockLedgerEntry, {
        itemId: item.id,
        itemName: item.name,
        type: dto.type,
        quantity: dto.quantity,
        // IN rows always carry a note, so FastAPI can protect this history on delete
        note: dto.note?.trim() || (isStockIn ? 'Stock received' : null),
        performedBy: userId,
      });

      const savedEntry = await manager.save(StockLedgerEntry, entry);

      return {
        entry: savedEntry,
        updatedQuantity: item.quantity,
      };
    });
  }

  async findAll(
    user: AuthUser,
    itemId?: number,
    limit = 100,
  ): Promise<StockLedgerEntry[]> {
    const safeLimit = Math.min(500, Math.max(1, limit || 100));
    const where: FindOptionsWhere<StockLedgerEntry> = {};

    if (itemId) {
      where.itemId = itemId;
    }

    if (user.role === 'staff') {
      where.performedBy = user.userId;
    }

    return this.ledgerRepo.find({
      where,
      order: { createdAt: 'DESC', id: 'DESC' },
      take: safeLimit,
    });
  }
}
