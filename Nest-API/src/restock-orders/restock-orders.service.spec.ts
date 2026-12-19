import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Item } from '../items/item.entity';
import {
  StockLedgerEntry,
  StockMovementType,
} from '../stock-ledger/stock-ledger.entity';
import { RestockOrder, RestockStatus } from './restock-order.entity';
import { RestockOrdersService } from './restock-orders.service';

describe('RestockOrdersService', () => {
  let service: RestockOrdersService;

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

  const mockOrderRepo = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  const mockItemRepo = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RestockOrdersService,
        { provide: DataSource, useValue: mockDataSource },
        { provide: getRepositoryToken(RestockOrder), useValue: mockOrderRepo },
        { provide: getRepositoryToken(Item), useValue: mockItemRepo },
      ],
    }).compile();

    service = module.get<RestockOrdersService>(RestockOrdersService);
  });

  it('creates a REQUESTED order with trimmed supplierName and note', async () => {
    mockItemRepo.findOne.mockResolvedValue({ id: 22, name: 'pen' });
    mockOrderRepo.create.mockImplementation((data: unknown) => data);
    mockOrderRepo.save.mockImplementation(async (data: unknown) => ({
      id: 1,
      ...(data as object),
    }));

    const result = await service.create(
      {
        itemId: 22,
        requestedQty: 5,
        supplierName: '  Acme Supply  ',
        note: '  Urgent  ',
      },
      1,
    );

    expect(result).toEqual({
      id: 1,
      itemId: 22,
      itemName: 'pen',
      requestedQty: 5,
      status: RestockStatus.REQUESTED,
      supplierName: 'Acme Supply',
      note: 'Urgent',
      requestedBy: 1,
    });
  });

  it('throws NotFoundException when creating an order for a missing item', async () => {
    mockItemRepo.findOne.mockResolvedValue(null);

    await expect(
      service.create({ itemId: 999, requestedQty: 5 }, 1),
    ).rejects.toThrow(NotFoundException);

    expect(mockOrderRepo.save).not.toHaveBeenCalled();
  });

  it('filters orders by optional status in findAll', async () => {
    const rows = [{ id: 1, status: RestockStatus.REQUESTED }];
    mockOrderRepo.find.mockResolvedValue(rows);

    await expect(service.findAll()).resolves.toEqual(rows);
    expect(mockOrderRepo.find).toHaveBeenCalledWith({
      where: {},
      order: { createdAt: 'DESC', id: 'DESC' },
      take: 100,
    });

    await expect(service.findAll(RestockStatus.REQUESTED)).resolves.toEqual(rows);
    expect(mockOrderRepo.find).toHaveBeenLastCalledWith({
      where: { status: RestockStatus.REQUESTED },
      order: { createdAt: 'DESC', id: 'DESC' },
      take: 100,
    });
  });

  it('returns stockUpdated false when status stays the same', async () => {
    const order = { id: 1, status: RestockStatus.APPROVED };
    mockManager.findOne.mockResolvedValue(order);

    const result = await service.updateStatus(
      1,
      { status: RestockStatus.APPROVED },
      1,
    );

    expect(result).toEqual({
      order,
      stockUpdated: false,
      updatedQuantity: null,
      ledgerEntry: null,
    });
    expect(mockManager.save).not.toHaveBeenCalled();
  });

  it('blocks invalid jump from REQUESTED to RECEIVED', async () => {
    mockManager.findOne.mockResolvedValue({
      id: 1,
      status: RestockStatus.REQUESTED,
    });

    await expect(
      service.updateStatus(1, { status: RestockStatus.RECEIVED }, 1),
    ).rejects.toThrow(BadRequestException);

    expect(mockManager.save).not.toHaveBeenCalled();
  });

  it('blocks moving an order out of RECEIVED status', async () => {
    mockManager.findOne.mockResolvedValue({
      id: 1,
      status: RestockStatus.RECEIVED,
    });

    await expect(
      service.updateStatus(1, { status: RestockStatus.ORDERED }, 1),
    ).rejects.toThrow(BadRequestException);

    expect(mockManager.save).not.toHaveBeenCalled();
  });

  it('auto-restocks item and logs IN ledger entry when moving ORDERED to RECEIVED', async () => {
    const order = {
      id: 1,
      itemId: 22,
      itemName: 'pen',
      requestedQty: 5,
      status: RestockStatus.ORDERED,
      note: null,
    };
    const item = { id: 22, name: 'pen', quantity: 15 };

    mockManager.findOne.mockImplementation(async (entity: unknown) => {
      if (entity === RestockOrder) return order;
      if (entity === Item) return item;
      return null;
    });
    mockManager.create.mockImplementation((_entity: unknown, data: unknown) => data);
    mockManager.save.mockImplementation(async (_entity: unknown, data: unknown) => data);

    const result = await service.updateStatus(
      1,
      { status: RestockStatus.RECEIVED },
      7,
    );

    expect(mockManager.findOne).toHaveBeenNthCalledWith(1, RestockOrder, {
      where: { id: 1 },
      lock: { mode: 'pessimistic_write' },
    });
    expect(mockManager.findOne).toHaveBeenNthCalledWith(2, Item, {
      where: { id: 22 },
      lock: { mode: 'pessimistic_write' },
    });
    expect(result.stockUpdated).toBe(true);
    expect(result.updatedQuantity).toBe(20);
    expect(result.order.status).toBe(RestockStatus.RECEIVED);
    expect(result.ledgerEntry).toEqual({
      itemId: 22,
      itemName: 'pen',
      type: StockMovementType.IN,
      quantity: 5,
      note: 'Restock order #1 received',
      performedBy: 7,
    });
    expect(mockManager.save).toHaveBeenCalledTimes(3);
  });

  it('prevents deleting a RECEIVED order and removes unreceived orders', async () => {
    mockOrderRepo.findOne.mockResolvedValueOnce({
      id: 1,
      status: RestockStatus.RECEIVED,
    });

    await expect(service.remove(1)).rejects.toThrow(BadRequestException);
    expect(mockOrderRepo.remove).not.toHaveBeenCalled();

    const openOrder = { id: 2, status: RestockStatus.REQUESTED };
    mockOrderRepo.findOne.mockResolvedValueOnce(openOrder);

    await expect(service.remove(2)).resolves.toEqual({ deleted: true, id: 2 });
    expect(mockOrderRepo.remove).toHaveBeenCalledWith(openOrder);
  });
});