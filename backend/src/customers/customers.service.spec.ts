import { CustomersService } from './customers.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('CustomersService', () => {
  const prisma = { customer: { findUnique: vi.fn(), create: vi.fn(), update: vi.fn() } };
  const service = new CustomersService(prisma as unknown as PrismaService);
  beforeEach(() => vi.clearAllMocks());

  it('creates a customer when the phone number is new', async () => {
    const customer = { fullName: 'Ada Lovelace', phone: '+15551234567', address: undefined };
    prisma.customer.findUnique.mockResolvedValue(null);
    prisma.customer.create.mockResolvedValue(customer);
    await expect(service.findOrCreate(customer.fullName, customer.phone)).resolves.toBe(customer);
  });
});
