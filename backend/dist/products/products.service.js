var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, Injectable, NotFoundException, } from '@nestjs/common';
import { ProductImageStorageService } from './product-image-storage.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
let ProductsService = class ProductsService {
    prisma;
    imageStorage;
    constructor(prisma, imageStorage) {
        this.prisma = prisma;
        this.imageStorage = imageStorage;
    }
    async create(dto) {
        const category = await this.prisma.category.findUnique({
            where: { id: dto.categoryId },
        });
        if (!category)
            throw new BadRequestException('Catégorie invalide');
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
    findAll(query, onlyActive = false) {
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
    async findOne(id) {
        const product = await this.prisma.product.findUnique({
            where: { id },
            include: { category: true, images: true },
        });
        if (!product)
            throw new NotFoundException('Produit introuvable');
        return product;
    }
    async update(id, dto) {
        const product = await this.findOne(id);
        const { categoryId, ...productData } = dto;
        if (categoryId) {
            const category = await this.prisma.category.findUnique({
                where: { id: categoryId },
            });
            if (!category)
                throw new BadRequestException('Catégorie invalide');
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
    async remove(id) {
        const product = await this.findOne(id);
        for (const image of product.images) {
            await this.imageStorage.delete(image.url);
        }
        return this.prisma.product.delete({ where: { id } });
    }
    async addImage(productId, file) {
        const product = await this.findOne(productId);
        const position = product.images.length;
        const url = await this.imageStorage.upload(file);
        return this.prisma.productImage.create({
            data: { url, position, productId },
        });
    }
    async removeImage(imageId) {
        const image = await this.prisma.productImage.findUnique({
            where: { id: imageId },
        });
        if (!image)
            throw new NotFoundException('Image introuvable');
        await this.imageStorage.delete(image.url);
        return this.prisma.productImage.delete({ where: { id: imageId } });
    }
    async decrementStock(productId, quantity) {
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
            if (!product)
                throw new NotFoundException('Produit introuvable');
            throw new BadRequestException(`Stock insuffisant pour "${product.name}"`);
        }
        return this.findOne(productId);
    }
};
ProductsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService,
        ProductImageStorageService])
], ProductsService);
export { ProductsService };
//# sourceMappingURL=products.service.js.map