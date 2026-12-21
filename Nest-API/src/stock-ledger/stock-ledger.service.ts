import {
  BadRequestException,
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

  async recordMovement(dto: CreateStockLedgerDto, userId: number) {
    if (dto.type !== StockMovementType.OUT) {
      throw new BadRequestException(
        'Direct stock additions (IN) are disabled. Use Restock Board to receive stock.',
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

      if (item.quantity < dto.quantity) {
        throw new BadRequestException(
          `Insufficient stock for "${item.name}". Available: ${item.quantity}, requested: ${dto.quantity}`,
        );
      }

      item.quantity -= dto.quantity;
      await manager.save(Item, item);

      const entry = manager.create(StockLedgerEntry, {
        itemId: item.id,
        itemName: item.name,
        type: StockMovementType.OUT,
        quantity: dto.quantity,
        note: dto.note?.trim() || null,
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
