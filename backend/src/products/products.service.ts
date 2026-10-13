import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  ILike,
  MoreThanOrEqual,
  Repository,
  type FindOptionsWhere,
} from 'typeorm';
import { Category } from '../categories/category.entity.js';
import { ProductImage } from './product-image.entity.js';
import { ProductImageStorageService } from './product-image-storage.service.js';
import { Product } from './product.entity.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { QueryProductDto } from './dto/query-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(ProductImage)
    private readonly imageRepository: Repository<ProductImage>,
    private readonly imageStorage: ProductImageStorageService,
  ) {}

  async create(dto: CreateProductDto) {
    const category = await this.categoryRepository.findOne({
      where: { id: dto.categoryId },
    });
    if (!category) throw new BadRequestException('Catégorie invalide');

    const product = this.productRepository.create({
      name: dto.name,
      description: dto.description,
      price: dto.price,
      stock: dto.stock,
      isActive: dto.isActive,
      category,
    });
    return this.productRepository.save(product);
  }

  findAll(query: QueryProductDto, onlyActive = false) {
    const where: FindOptionsWhere<Product> = onlyActive
      ? { isActive: true }
      : {};
    if (query.categoryId) where.category = { id: query.categoryId };
    if (query.search) where.name = ILike(`%${query.search}%`);

    return this.productRepository.find({
      where,
      relations: { category: true, images: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string) {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: { category: true, images: true },
    });
    if (!product) throw new NotFoundException('Produit introuvable');
    return product;
  }

  async update(id: string, dto: UpdateProductDto) {
    const product = await this.findOne(id);
    const { categoryId, ...productData } = dto;
    if (categoryId) {
      const category = await this.categoryRepository.findOne({
        where: { id: categoryId },
      });
      if (!category) throw new BadRequestException('Catégorie invalide');
      product.category = category;
    }
    Object.assign(product, productData);
    return this.productRepository.save(product);
  }

  async remove(id: string) {
    const product = await this.findOne(id);
    for (const image of product.images) {
      await this.imageStorage.delete(image.url);
    }
    return this.productRepository.remove(product);
  }

  async addImage(productId: string, file: Express.Multer.File) {
    const product = await this.findOne(productId);
    const position = product.images.length;
    const url = await this.imageStorage.upload(file);
    const image = this.imageRepository.create({ url, position, product });
    return this.imageRepository.save(image);
  }

  async removeImage(imageId: string) {
    const image = await this.imageRepository.findOne({
      where: { id: imageId },
    });
    if (!image) throw new NotFoundException('Image introuvable');
    await this.imageStorage.delete(image.url);
    return this.imageRepository.remove(image);
  }

  async decrementStock(productId: string, quantity: number) {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new BadRequestException('La quantité doit être un entier positif');
    }

    const result = await this.productRepository.decrement(
      { id: productId, stock: MoreThanOrEqual(quantity) },
      'stock',
      quantity,
    );

    if (result.affected === 0) {
      const product = await this.productRepository.findOne({
        where: { id: productId },
      });
      if (!product) throw new NotFoundException('Produit introuvable');
      throw new BadRequestException(`Stock insuffisant pour "${product.name}"`);
    }

    return this.findOne(productId);
  }
}
