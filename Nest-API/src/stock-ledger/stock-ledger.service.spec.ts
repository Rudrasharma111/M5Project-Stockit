import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Item } from '../items/item.entity';
import { StockLedgerEntry, StockMovementType } from './stock-ledger.entity';
import { StockLedgerService } from './stock-ledger.service';

describe('StockLedgerService', () => {
  let service: StockLedgerService;

  const mockManager = {
    findOne: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
  };

  const mockDataSource = {
    transaction: jest.fn(
      async (cb: (manager: typeof mockManager) => unknown) => cb(mockManager),
    ),
  };

  const mockLedgerRepo = {
    find: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StockLedgerService,
        { provide: DataSource, useValue: mockDataSource },
        {
          provide: getRepositoryToken(StockLedgerEntry),
          useValue: mockLedgerRepo,
        },
      ],
    }).compile();

    service = module.get<StockLedgerService>(StockLedgerService);
  });

  it('adds quantity and saves an IN ledger entry for an inventory manager', async () => {
    mockManager.findOne.mockResolvedValue({ id: 22, name: 'pen', quantity: 0 });
    mockManager.create.mockImplementation((_entity: unknown, data: unknown) => data);
    mockManager.save.mockImplementation(async (_entity: unknown, data: unknown) => data);

    const result = await service.recordMovement(
      { itemId: 22, type: StockMovementType.IN, quantity: 5 },
      3,
      'inventory_manager',
    );

    expect(mockManager.findOne).toHaveBeenCalledWith(Item, {
      where: { id: 22 },
      lock: { mode: 'pessimistic_write' },
    });
    expect(result).toEqual({
      updatedQuantity: 5,
      entry: {
        itemId: 22,
        itemName: 'pen',
        type: StockMovementType.IN,
        quantity: 5,
        note: 'Stock received',
        performedBy: 3,
      },
    });
    expect(mockManager.save).toHaveBeenCalledTimes(2);
  });

  it('does not allow staff to add stock', async () => {
    await expect(
      service.recordMovement(
        { itemId: 22, type: StockMovementType.IN, quantity: 5 },
        2,
        'staff',
      ),
    ).rejects.toThrow(ForbiddenException);

    expect(mockDataSource.transaction).not.toHaveBeenCalled();
    expect(mockManager.save).not.toHaveBeenCalled();
  });

  it('subtracts quantity and saves a trimmed OUT ledger entry with row lock', async () => {
    const item = { id: 22, name: 'pen', quantity: 15 };
    mockManager.findOne.mockResolvedValue(item);
    mockManager.create.mockImplementation((_entity: unknown, data: unknown) => data);
    mockManager.save.mockImplementation(async (_entity: unknown, data: unknown) => data);

    const result = await service.recordMovement(
      {
        itemId: 22,
        type: StockMovementType.OUT,
        quantity: 4,
        note: '  [Sale] Rahul  ',
      },
      2,
      'staff',
    );

    expect(mockManager.findOne).toHaveBeenCalledWith(Item, {
      where: { id: 22 },
      lock: { mode: 'pessimistic_write' },
    });
    expect(result).toEqual({
      updatedQuantity: 11,
      entry: {
        itemId: 22,
        itemName: 'pen',
        type: StockMovementType.OUT,
        quantity: 4,
        note: '[Sale] Rahul',
        performedBy: 2,
      },
    });
    expect(mockManager.save).toHaveBeenCalledTimes(2);
  });

  it('throws BadRequestException when OUT quantity exceeds available stock', async () => {
    mockManager.findOne.mockResolvedValue({ id: 22, name: 'pen', quantity: 3 });

    await expect(
      service.recordMovement(
        {
          itemId: 22,
          type: StockMovementType.OUT,
          quantity: 5,
        },
        1,
        'admin',
      ),
    ).rejects.toThrow(BadRequestException);

    expect(mockManager.save).not.toHaveBeenCalled();
  });

  it('throws NotFoundException when item does not exist', async () => {
    mockManager.findOne.mockResolvedValue(null);

    await expect(
      service.recordMovement(
        {
          itemId: 999,
          type: StockMovementType.OUT,
          quantity: 5,
        },
        1,
        'admin',
      ),
    ).rejects.toThrow(NotFoundException);

    expect(mockManager.save).not.toHaveBeenCalled();
  });

  it('returns ledger entries with optional itemId filter', async () => {
    const rows = [{ id: 1 } as never];
    mockLedgerRepo.find.mockResolvedValue(rows);

    const admin = { userId: 1, role: 'admin' };
    const staff = { userId: 7, role: 'staff' };

    await expect(service.findAll(admin)).resolves.toEqual(rows);
    expect(mockLedgerRepo.find).toHaveBeenCalledWith({
      where: {},
      order: { createdAt: 'DESC', id: 'DESC' },
      take: 100,
    });

    await expect(service.findAll(admin, 22)).resolves.toEqual(rows);
    expect(mockLedgerRepo.find).toHaveBeenCalledWith({
      where: { itemId: 22 },
      order: { createdAt: 'DESC', id: 'DESC' },
      take: 100,
    });

    await expect(service.findAll(staff, 22, 50)).resolves.toEqual(rows);
    expect(mockLedgerRepo.find).toHaveBeenCalledWith({
      where: { itemId: 22, performedBy: 7 },
      order: { createdAt: 'DESC', id: 'DESC' },
      take: 50,
    });
  });
});