import { NotFoundException } from '@nestjs/common';
import { CategoriesService } from './categories.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('CategoriesService', () => {
  const prisma = { category: { create: vi.fn(), findMany: vi.fn(), findUnique: vi.fn(), update: vi.fn(), delete: vi.fn() } };
  const service = new CategoriesService(prisma as unknown as PrismaService);
  beforeEach(() => vi.clearAllMocks());

  it('creates a category', async () => {
    const category = { id: 'category-id', name: 'Bags' };
    prisma.category.create.mockResolvedValue(category);
    await expect(service.create({ name: 'Bags' })).resolves.toBe(category);
  });

  it('filters active categories', async () => {
    await service.findAll(true);
    expect(prisma.category.findMany).toHaveBeenCalledWith({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
  });

  it('throws when a category does not exist', async () => {
    prisma.category.findUnique.mockResolvedValue(null);
    await expect(service.findOne('missing-id')).rejects.toBeInstanceOf(NotFoundException);
  });
});
