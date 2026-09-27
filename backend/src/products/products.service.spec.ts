import { BadRequestException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Category } from '../categories/category.entity.js';
import { ProductImage } from './product-image.entity.js';
import { Product } from './product.entity.js';
import { ProductsService } from './products.service.js';

describe('ProductsService', () => {
  const productRepository = {
    create: vi.fn(),
    save: vi.fn(),
    find: vi.fn(),
    findOne: vi.fn(),
    remove: vi.fn(),
    decrement: vi.fn(),
  };
  const categoryRepository = { findOne: vi.fn() };
  const imageRepository = {
    create: vi.fn(),
    save: vi.fn(),
    findOne: vi.fn(),
    remove: vi.fn(),
  };
  const service = new ProductsService(
    productRepository as unknown as Repository<Product>,
    categoryRepository as unknown as Repository<Category>,
    imageRepository as unknown as Repository<ProductImage>,
  );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects a product with an unknown category', async () => {
    categoryRepository.findOne.mockResolvedValue(null);

    await expect(
      service.create({ name: 'Bag', price: 20, categoryId: 'unknown-id' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('does not decrement stock below zero', async () => {
    productRepository.decrement.mockResolvedValue({ affected: 0 });
    productRepository.findOne.mockResolvedValue({ name: 'Bag', stock: 1 });

    await expect(service.decrementStock('product-id', 2)).rejects.toThrow(
      'Stock insuffisant pour "Bag"',
    );
  });

  it('rejects non-positive or fractional stock quantities', async () => {
    await expect(
      service.decrementStock('product-id', 0),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      service.decrementStock('product-id', 1.5),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(productRepository.decrement).not.toHaveBeenCalled();
  });
});
