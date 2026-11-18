import { PrismaService } from '../prisma/prisma.service.js';
import { CustomersService } from '../customers/customers.service.js';
import { OrdersService } from './orders.service.js';
import { WhatsappService } from './whatsapp.service.js';
import { OrderStatus } from '@prisma/client';

describe('OrdersService', () => {
  const prisma = {
    order: { findMany: vi.fn(), findUnique: vi.fn(), update: vi.fn(), count: vi.fn(), aggregate: vi.fn(), create: vi.fn() },
    $transaction: vi.fn(),
  };
  const customersService = { findOrCreate: vi.fn() };
  const whatsappService = { generateOrderLink: vi.fn() };
  const service = new OrdersService(prisma as unknown as PrismaService, customersService as unknown as CustomersService, whatsappService as unknown as WhatsappService);
  beforeEach(() => vi.clearAllMocks());

  it('calculates totals and decrements stock transactionally', async () => {
    const customer = { id: 'customer-id' };
    const product = { id: 'product-id', name: 'Bag', price: '19.99', stock: 5 };
    const savedOrder = {
      id: 'order-id',
      total: '39.98',
      customer,
      items: [{ product, quantity: 2, unitPrice: '19.99' }],
    };
    const tx = {
      product: { findUnique: vi.fn(), updateMany: vi.fn() },
      order: { create: vi.fn() },
    };
    prisma.$transaction.mockImplementation(async (callback) => callback(tx));
    customersService.findOrCreate.mockResolvedValue(customer);
    tx.product.findUnique.mockResolvedValue(product);
    tx.product.updateMany.mockResolvedValue({ count: 1 });
    tx.order.create.mockResolvedValue(savedOrder);
    whatsappService.generateOrderLink.mockReturnValue('https://wa.me/2250700000000?text=order');

    const result = await service.create({
      fullName: 'Ada Lovelace',
      phone: '+15551234567',
      deliveryDetails: 'Près de la pharmacie',
      comment: 'Appeler à l’arrivée',
      items: [{ productId: product.id, quantity: 2 }],
    });

    expect(tx.product.updateMany).toHaveBeenCalledWith({
      where: { id: 'product-id', stock: { gte: 2 } },
      data: { stock: { decrement: 2 } },
    });
    expect(result.order).toBe(savedOrder);
  });

  it('returns dashboard totals and excludes cancelled revenue', async () => {
    prisma.order.count.mockResolvedValueOnce(8).mockResolvedValueOnce(3);
    prisma.order.aggregate.mockResolvedValue({ _sum: { total: '12500.50' } });

    await expect(service.getDashboardStats()).resolves.toEqual({
      totalOrders: 8,
      pendingOrders: 3,
      totalRevenue: 12500.5,
    });
    expect(prisma.order.count).toHaveBeenNthCalledWith(2, { where: { status: OrderStatus.pending } });
  });
});
