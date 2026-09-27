import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Category } from './category.entity.js';
import { CategoriesService } from './categories.service.js';

describe('CategoriesService', () => {
  const repository = {
    create: vi.fn(),
    save: vi.fn(),
    find: vi.fn(),
    findOne: vi.fn(),
    remove: vi.fn(),
  };
  const service = new CategoriesService(
    repository as unknown as Repository<Category>,
  );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates and saves a category', async () => {
    const dto = { name: 'Bags' };
    const category = { id: 'category-id', ...dto } as Category;
    repository.create.mockReturnValue(category);
    repository.save.mockResolvedValue(category);

    await expect(service.create(dto)).resolves.toBe(category);
    expect(repository.create).toHaveBeenCalledWith(dto);
    expect(repository.save).toHaveBeenCalledWith(category);
  });

  it('filters active categories and sorts by name', async () => {
    repository.find.mockResolvedValue([]);

    await service.findAll(true);

    expect(repository.find).toHaveBeenCalledWith({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  });

  it('throws when a category does not exist', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(service.findOne('missing-id')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('updates and removes existing categories', async () => {
    const category = {
      id: 'category-id',
      name: 'Old name',
      slug: null,
      isActive: true,
      products: [],
      createdAt: new Date(),
    } as Category;
    repository.findOne.mockResolvedValue(category);
    repository.save.mockResolvedValue(category);
    repository.remove.mockResolvedValue(category);

    await service.update(category.id, { name: 'New name' });
    expect(category.name).toBe('New name');
    expect(repository.save).toHaveBeenCalledWith(category);

    await expect(service.remove(category.id)).resolves.toBe(category);
    expect(repository.remove).toHaveBeenCalledWith(category);
  });
});
