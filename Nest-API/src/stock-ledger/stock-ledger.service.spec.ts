import { BadRequestException, NotFoundException } from '@nestjs/common';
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

  it('adds quantity and saves a trimmed IN ledger entry with row lock', async () => {
    const item = { id: 22, name: 'pen', quantity: 15 };
    mockManager.findOne.mockResolvedValue(item);
    mockManager.create.mockImplementation((_entity: unknown, data: unknown) => data);
    mockManager.save.mockImplementation(async (_entity: unknown, data: unknown) => data);

    const result = await service.recordMovement(
      {
        itemId: 22,
        type: StockMovementType.IN,
        quantity: 5,
        note: '  Restock arrived  ',
      },
      1,
    );

    expect(mockManager.findOne).toHaveBeenCalledWith(Item, {
      where: { id: 22 },
      lock: { mode: 'pessimistic_write' },
    });
    expect(result).toEqual({
      updatedQuantity: 20,
      entry: {
        itemId: 22,
        itemName: 'pen',
        type: StockMovementType.IN,
        quantity: 5,
        note: 'Restock arrived',
        performedBy: 1,
      },
    });
    expect(mockManager.save).toHaveBeenCalledTimes(2);
  });

  it('subtracts quantity on a valid OUT movement', async () => {
    const item = { id: 22, name: 'pen', quantity: 15 };
    mockManager.findOne.mockResolvedValue(item);
    mockManager.create.mockImplementation((_entity: unknown, data: unknown) => data);
    mockManager.save.mockImplementation(async (_entity: unknown, data: unknown) => data);

    const result = await service.recordMovement(
      {
        itemId: 22,
        type: StockMovementType.OUT,
        quantity: 4,
      },
      2,
    );

    expect(result.updatedQuantity).toBe(11);
    expect(result.entry).toMatchObject({
      type: StockMovementType.OUT,
      quantity: 4,
      note: null,
      performedBy: 2,
    });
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
          type: StockMovementType.IN,
          quantity: 5,
        },
        1,
      ),
    ).rejects.toThrow(NotFoundException);

    expect(mockManager.save).not.toHaveBeenCalled();
  });

  it('returns ledger entries with optional itemId filter', async () => {
    const rows = [{ id: 1, itemId: 22 }];
    mockLedgerRepo.find.mockResolvedValue(rows);

    await expect(service.findAll()).resolves.toEqual(rows);
    expect(mockLedgerRepo.find).toHaveBeenCalledWith({
      where: {},
      order: { createdAt: 'DESC', id: 'DESC' },
    });

    await expect(service.findAll(22)).resolves.toEqual(rows);
    expect(mockLedgerRepo.find).toHaveBeenLastCalledWith({
      where: { itemId: 22 },
      order: { createdAt: 'DESC', id: 'DESC' },
    });
  });
});