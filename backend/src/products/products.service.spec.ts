import { BadRequestException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Category } from '../categories/category.entity.js';
import { ProductImage } from './product-image.entity.js';
import { ProductImageStorageService } from './product-image-storage.service.js';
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
  const imageStorage = {
    upload: vi.fn(),
    delete: vi.fn(),
  };
  const service = new ProductsService(
    productRepository as unknown as Repository<Product>,
    categoryRepository as unknown as Repository<Category>,
    imageRepository as unknown as Repository<ProductImage>,
    imageStorage as unknown as ProductImageStorageService,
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

  it('uploads product images to object storage and saves their public URL', async () => {
    const file = {
      buffer: Buffer.from('image'),
      mimetype: 'image/jpeg',
      size: 5,
    } as Express.Multer.File;
    const product = { id: 'product-id', images: [] };
    productRepository.findOne.mockResolvedValue(product);
    imageStorage.upload.mockResolvedValue(
      'http://localhost:9000/djan-products/products/image.jpg',
    );
    imageRepository.create.mockImplementation((values) => values);
    imageRepository.save.mockImplementation(async (image) => image);

    await expect(service.addImage('product-id', file)).resolves.toEqual({
      url: 'http://localhost:9000/djan-products/products/image.jpg',
      position: 0,
      product,
    });
    expect(imageStorage.upload).toHaveBeenCalledWith(file);
  });

  it('deletes MinIO images before deleting their database records', async () => {
    const image = {
      id: 'image-id',
      url: 'http://localhost:9000/djan-products/products/image.jpg',
    };
    imageRepository.findOne.mockResolvedValue(image);
    imageStorage.delete.mockResolvedValue(undefined);
    imageRepository.remove.mockResolvedValue(image);

    await expect(service.removeImage('image-id')).resolves.toBe(image);
    expect(imageStorage.delete).toHaveBeenCalledWith(image.url);
    expect(imageRepository.remove).toHaveBeenCalledWith(image);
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
