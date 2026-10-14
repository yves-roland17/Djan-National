var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { BadRequestException, Injectable, NotFoundException, } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, MoreThanOrEqual, Repository, } from 'typeorm';
import { Category } from '../categories/category.entity.js';
import { ProductImage } from './product-image.entity.js';
import { ProductImageStorageService } from './product-image-storage.service.js';
import { Product } from './product.entity.js';
let ProductsService = class ProductsService {
    productRepository;
    categoryRepository;
    imageRepository;
    imageStorage;
    constructor(productRepository, categoryRepository, imageRepository, imageStorage) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.imageRepository = imageRepository;
        this.imageStorage = imageStorage;
    }
    async create(dto) {
        const category = await this.categoryRepository.findOne({
            where: { id: dto.categoryId },
        });
        if (!category)
            throw new BadRequestException('Catégorie invalide');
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
    findAll(query, onlyActive = false) {
        const where = onlyActive
            ? { isActive: true }
            : {};
        if (query.categoryId)
            where.category = { id: query.categoryId };
        if (query.search)
            where.name = ILike(`%${query.search}%`);
        return this.productRepository.find({
            where,
            relations: { category: true, images: true },
            order: { createdAt: 'DESC' },
        });
    }
    async findOne(id) {
        const product = await this.productRepository.findOne({
            where: { id },
            relations: { category: true, images: true },
        });
        if (!product)
            throw new NotFoundException('Produit introuvable');
        return product;
    }
    async update(id, dto) {
        const product = await this.findOne(id);
        const { categoryId, ...productData } = dto;
        if (categoryId) {
            const category = await this.categoryRepository.findOne({
                where: { id: categoryId },
            });
            if (!category)
                throw new BadRequestException('Catégorie invalide');
            product.category = category;
        }
        Object.assign(product, productData);
        return this.productRepository.save(product);
    }
    async remove(id) {
        const product = await this.findOne(id);
        for (const image of product.images) {
            await this.imageStorage.delete(image.url);
        }
        return this.productRepository.remove(product);
    }
    async addImage(productId, file) {
        const product = await this.findOne(productId);
        const position = product.images.length;
        const url = await this.imageStorage.upload(file);
        const image = this.imageRepository.create({ url, position, product });
        return this.imageRepository.save(image);
    }
    async removeImage(imageId) {
        const image = await this.imageRepository.findOne({
            where: { id: imageId },
        });
        if (!image)
            throw new NotFoundException('Image introuvable');
        await this.imageStorage.delete(image.url);
        return this.imageRepository.remove(image);
    }
    async decrementStock(productId, quantity) {
        if (!Number.isInteger(quantity) || quantity <= 0) {
            throw new BadRequestException('La quantité doit être un entier positif');
        }
        const result = await this.productRepository.decrement({ id: productId, stock: MoreThanOrEqual(quantity) }, 'stock', quantity);
        if (result.affected === 0) {
            const product = await this.productRepository.findOne({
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
    __param(0, InjectRepository(Product)),
    __param(1, InjectRepository(Category)),
    __param(2, InjectRepository(ProductImage)),
    __metadata("design:paramtypes", [Repository,
        Repository,
        Repository,
        ProductImageStorageService])
], ProductsService);
export { ProductsService };
//# sourceMappingURL=products.service.js.map