import { Repository } from 'typeorm';
import { Category } from '../categories/category.entity.js';
import { ProductImage } from './product-image.entity.js';
import { ProductImageStorageService } from './product-image-storage.service.js';
import { Product } from './product.entity.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { QueryProductDto } from './dto/query-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
export declare class ProductsService {
    private readonly productRepository;
    private readonly categoryRepository;
    private readonly imageRepository;
    private readonly imageStorage;
    constructor(productRepository: Repository<Product>, categoryRepository: Repository<Category>, imageRepository: Repository<ProductImage>, imageStorage: ProductImageStorageService);
    create(dto: CreateProductDto): Promise<Product>;
    findAll(query: QueryProductDto, onlyActive?: boolean): Promise<Product[]>;
    findOne(id: string): Promise<Product>;
    update(id: string, dto: UpdateProductDto): Promise<Product>;
    remove(id: string): Promise<Product>;
    addImage(productId: string, file: Express.Multer.File): Promise<ProductImage>;
    removeImage(imageId: string): Promise<ProductImage>;
    decrementStock(productId: string, quantity: number): Promise<Product>;
}
