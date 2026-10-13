import { DataSource, Repository } from 'typeorm';
import { CustomersService } from '../customers/customers.service.js';
import { Product } from '../products/product.entity.js';
import { Order, OrderStatus } from './order.entity.js';
import { OrdersService } from './orders.service.js';
import { WhatsappService } from './whatsapp.service.js';

describe('OrdersService', () => {
  const orderRepository = {
    find: vi.fn(),
    findOne: vi.fn(),
    save: vi.fn(),
    count: vi.fn(),
    createQueryBuilder: vi.fn(),
  };
  const customersService = { findOrCreate: vi.fn() };
  const manager = {
    findOne: vi.fn(),
    save: vi.fn(),
    create: vi.fn(),
  };
  const dataSource = {
    transaction: vi.fn((callback) => callback(manager)),
  };
  const whatsappService = { generateOrderLink: vi.fn() };
  const service = new OrdersService(
    orderRepository as unknown as Repository<Order>,
    customersService as unknown as CustomersService,
    dataSource as unknown as DataSource,
    whatsappService as unknown as WhatsappService,
  );

  beforeEach(() => {
    vi.clearAllMocks();
    dataSource.transaction.mockImplementation((callback) => callback(manager));
  });

  it('calculates totals on the server and decrements stock transactionally', async () => {
    const customer = { id: 'customer-id' };
    const product = {
      id: 'product-id',
      name: 'Bag',
      price: '19.99',
      stock: 5,
    };
    const savedOrder = { id: 'order-id', total: 39.98 };
    const fullOrder = {
      ...savedOrder,
      customer,
      items: [{ product, quantity: 2, unitPrice: 19.99 }],
    } as Order;
    customersService.findOrCreate.mockResolvedValue(customer);
    manager.findOne
      .mockResolvedValueOnce(product)
      .mockResolvedValueOnce(fullOrder);
    manager.create.mockImplementation((_entity, values) => values);
    manager.save.mockImplementation(async (entity) => entity);
    manager.save
      .mockResolvedValueOnce(product)
      .mockResolvedValueOnce(savedOrder);
    whatsappService.generateOrderLink.mockReturnValue(
      'https://wa.me/2250700000000?text=order',
    );

    const result = await service.create({
      fullName: 'Ada Lovelace',
      phone: '+15551234567',
      deliveryDetails: 'Près de la pharmacie',
      comment: 'Appeler à l’arrivée',
      items: [{ productId: product.id, quantity: 2 }],
    });

    expect(dataSource.transaction).toHaveBeenCalledOnce();
    expect(customersService.findOrCreate).toHaveBeenCalledWith(
      'Ada Lovelace',
      '+15551234567',
      undefined,
      manager,
    );
    expect(manager.findOne).toHaveBeenCalledWith(Product, {
      where: { id: product.id },
      lock: { mode: 'pessimistic_write' },
    });
    expect(product.stock).toBe(3);
    expect(manager.create).toHaveBeenCalledWith(
      Order,
      expect.objectContaining({
        deliveryDetails: 'Près de la pharmacie',
        comment: 'Appeler à l’arrivée',
      }),
    );
    expect(whatsappService.generateOrderLink).toHaveBeenCalledWith(fullOrder);
    expect(result).toEqual({
      order: fullOrder,
      whatsappLink: 'https://wa.me/2250700000000?text=order',
    });
  });

  it('returns dashboard totals and excludes cancelled revenue', async () => {
    const queryBuilder = {
      select: vi.fn(),
      where: vi.fn(),
      getRawOne: vi.fn(),
    };
    queryBuilder.select.mockReturnValue(queryBuilder);
    queryBuilder.where.mockReturnValue(queryBuilder);
    queryBuilder.getRawOne.mockResolvedValue({ revenue: '12500.50' });
    orderRepository.count.mockResolvedValueOnce(8).mockResolvedValueOnce(3);
    orderRepository.createQueryBuilder.mockReturnValue(queryBuilder);

    await expect(service.getDashboardStats()).resolves.toEqual({
      totalOrders: 8,
      pendingOrders: 3,
      totalRevenue: 12500.5,
    });
    expect(orderRepository.count).toHaveBeenNthCalledWith(2, {
      where: { status: OrderStatus.PENDING },
    });
    expect(queryBuilder.where).toHaveBeenCalledWith(
      'order.status != :cancelled',
      { cancelled: OrderStatus.CANCELLED },
    );
  });

  it('rejects the entire order when a product has insufficient stock', async () => {
    customersService.findOrCreate.mockResolvedValue({ id: 'customer-id' });
    manager.findOne
      .mockResolvedValueOnce({
        id: 'available-product',
        name: 'Available',
        price: 10,
        stock: 4,
      })
      .mockResolvedValueOnce({
        id: 'unavailable-product',
        name: 'Unavailable',
        price: 20,
        stock: 1,
      });
    manager.create.mockImplementation((_entity, values) => values);
    manager.save.mockImplementation(async (entity) => entity);

    await expect(
      service.create({
        fullName: 'Ada Lovelace',
        phone: '+15551234567',
        items: [
          { productId: 'available-product', quantity: 2 },
          { productId: 'unavailable-product', quantity: 2 },
        ],
      }),
    ).rejects.toThrow('Stock insuffisant pour "Unavailable"');

    expect(dataSource.transaction).toHaveBeenCalledOnce();
    expect(manager.create).toHaveBeenCalledOnce();
    expect(whatsappService.generateOrderLink).not.toHaveBeenCalled();
  });
});
