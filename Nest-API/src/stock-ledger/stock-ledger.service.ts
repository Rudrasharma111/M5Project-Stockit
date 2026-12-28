import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { AuthUser } from '../auth/jwt.strategy';
import { Item } from '../items/item.entity';
import { CreateStockLedgerDto } from './create-stock-ledger.dto';
import { StockLedgerEntry, StockMovementType } from './stock-ledger.entity';

@Injectable()
export class StockLedgerService {
  constructor(
    private readonly dataSource: DataSource, // for transactions
    @InjectRepository(StockLedgerEntry)
    private readonly ledgerRepo: Repository<StockLedgerEntry>, // for reading history
  ) {}

  // Sell an item (only OUT is allowed from the stock page)
  async recordMovement(dto: CreateStockLedgerDto, userId: number) {
    if (dto.type !== StockMovementType.OUT) {
      throw new BadRequestException('Only stock OUT is allowed here');
    }

    // Transaction: everything is saved, or nothing is saved
    return this.dataSource.transaction(async (manager) => {
      const item = await manager.findOne(Item, {
        where: { id: dto.itemId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!item) throw new NotFoundException('Item not found');

      // 2. Check the stock
      if (dto.quantity > item.quantity) {
        throw new BadRequestException(`Insufficient stock. Available: ${item.quantity}`);
      }

      // 3. Reduce the stock
      item.quantity = item.quantity - dto.quantity;
      await manager.save(Item, item);

      // 4. Write one history row
      const row = manager.create(StockLedgerEntry, {
        itemId: item.id,
        itemName: item.name,
        type: dto.type,
        quantity: dto.quantity,
        note: dto.note?.trim() || null,
        performedBy: userId,
      });
      const entry = await manager.save(StockLedgerEntry, row);

      return { entry, updatedQuantity: item.quantity };
    });
  }

  // History, newest first. Staff see only their own rows
  async findAll(user: AuthUser, itemId?: number, limit = 100) {
    const where: { itemId?: number; performedBy?: number } = {};
    if (itemId) where.itemId = itemId;
    if (user.role === 'staff') where.performedBy = user.userId;

    return this.ledgerRepo.find({ where, order: { createdAt: 'DESC', id: 'DESC' }, take: limit });
  }
}