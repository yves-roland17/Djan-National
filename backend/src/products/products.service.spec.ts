import { BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProductImageStorageService } from './product-image-storage.service.js';
import { ProductsService } from './products.service.js';

describe('ProductsService', () => {
  const prisma = {
    category: { findUnique: vi.fn() },
    product: { findUnique: vi.fn(), findMany: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn(), updateMany: vi.fn() },
    productImage: { findUnique: vi.fn(), create: vi.fn(), delete: vi.fn() },
  };
  const imageStorage = { upload: vi.fn(), delete: vi.fn() };
  const service = new ProductsService(prisma as unknown as PrismaService, imageStorage as unknown as ProductImageStorageService);
  beforeEach(() => vi.clearAllMocks());

  it('rejects a product with an unknown category', async () => {
    prisma.category.findUnique.mockResolvedValue(null);
    await expect(service.create({ name: 'Bag', price: 20, categoryId: 'unknown-id' })).rejects.toBeInstanceOf(BadRequestException);
  });

  it('saves an uploaded image URL', async () => {
    const file = { buffer: Buffer.from('image'), mimetype: 'image/jpeg', size: 5 } as Express.Multer.File;
    prisma.product.findUnique.mockResolvedValue({ id: 'product-id', images: [] });
    imageStorage.upload.mockResolvedValue('http://localhost:9000/djan-products/products/image.jpg');
    prisma.productImage.create.mockResolvedValue({ id: 'image-id', url: 'http://localhost:9000/djan-products/products/image.jpg', position: 0 });

    await expect(service.addImage('product-id', file)).resolves.toMatchObject({ position: 0 });
  });

  it('rejects invalid stock quantities', async () => {
    await expect(service.decrementStock('product-id', 0)).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.decrementStock('product-id', 1.5)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('reports insufficient stock atomically', async () => {
    prisma.product.updateMany.mockResolvedValue({ count: 0 });
    prisma.product.findUnique.mockResolvedValue({ name: 'Bag', stock: 1 });
    await expect(service.decrementStock('product-id', 2)).rejects.toThrow('Stock insuffisant pour "Bag"');
  });
});
