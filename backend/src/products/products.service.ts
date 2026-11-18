import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ProductImageStorageService } from './product-image-storage.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { QueryProductDto } from './dto/query-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly imageStorage: ProductImageStorageService,
  ) {}

  async create(dto: CreateProductDto) {
    const category = await this.prisma.category.findUnique({
      where: { id: dto.categoryId },
    });
    if (!category) throw new BadRequestException('Catégorie invalide');

    return this.prisma.product.create({
      data: {
        name: dto.name,
        description: dto.description,
        price: dto.price,
        stock: dto.stock ?? 0,
        isActive: dto.isActive ?? true,
        categoryId: category.id,
      },
      include: { category: true, images: true },
    });
  }

  findAll(query: QueryProductDto, onlyActive = false) {
    return this.prisma.product.findMany({
      where: {
        ...(onlyActive ? { isActive: true } : {}),
        ...(query.categoryId ? { categoryId: query.categoryId } : {}),
        ...(query.search
          ? { name: { contains: query.search, mode: 'insensitive' } }
          : {}),
      },
      include: { category: true, images: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { category: true, images: true },
    });
    if (!product) throw new NotFoundException('Produit introuvable');
    return product;
  }

  async update(id: string, dto: UpdateProductDto) {
    const product = await this.findOne(id);
    const { categoryId, ...productData } = dto;
    if (categoryId) {
      const category = await this.prisma.category.findUnique({
        where: { id: categoryId },
      });
      if (!category) throw new BadRequestException('Catégorie invalide');
      return this.prisma.product.update({
        where: { id },
        data: { ...productData, categoryId: category.id },
        include: { category: true, images: true },
      });
    }
    return this.prisma.product.update({
      where: { id },
      data: productData,
      include: { category: true, images: true },
    });
  }

  async remove(id: string) {
    const product = await this.findOne(id);
    for (const image of product.images) {
      await this.imageStorage.delete(image.url);
    }
    return this.prisma.product.delete({ where: { id } });
  }

  async addImage(productId: string, file: Express.Multer.File) {
    const product = await this.findOne(productId);
    const position = product.images.length;
    const url = await this.imageStorage.upload(file);
    return this.prisma.productImage.create({
      data: { url, position, productId },
    });
  }

  async removeImage(imageId: string) {
    const image = await this.prisma.productImage.findUnique({
      where: { id: imageId },
    });
    if (!image) throw new NotFoundException('Image introuvable');
    await this.imageStorage.delete(image.url);
    return this.prisma.productImage.delete({ where: { id: imageId } });
  }

  async decrementStock(productId: string, quantity: number) {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new BadRequestException('La quantité doit être un entier positif');
    }

    const result = await this.prisma.product.updateMany({
      where: { id: productId, stock: { gte: quantity } },
      data: { stock: { decrement: quantity } },
    });

    if (result.count === 0) {
      const product = await this.prisma.product.findUnique({
        where: { id: productId },
      });
      if (!product) throw new NotFoundException('Produit introuvable');
      throw new BadRequestException(`Stock insuffisant pour "${product.name}"`);
    }

    return this.findOne(productId);
  }
}
