import { ProductImageStorageService } from './product-image-storage.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { QueryProductDto } from './dto/query-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
export declare class ProductsService {
    private readonly prisma;
    private readonly imageStorage;
    constructor(prisma: PrismaService, imageStorage: ProductImageStorageService);
    create(dto: CreateProductDto): Promise<{
        category: {
            id: string;
            name: string;
            slug: string | null;
            isActive: boolean;
            createdAt: Date;
        } | null;
        images: {
            id: string;
            productId: string;
            url: string;
            position: number;
        }[];
    } & {
        description: string | null;
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        price: import("@prisma/client-runtime-utils").Decimal;
        stock: number;
        categoryId: string | null;
    }>;
    findAll(query: QueryProductDto, onlyActive?: boolean): import("@prisma/client").Prisma.PrismaPromise<({
        category: {
            id: string;
            name: string;
            slug: string | null;
            isActive: boolean;
            createdAt: Date;
        } | null;
        images: {
            id: string;
            productId: string;
            url: string;
            position: number;
        }[];
    } & {
        description: string | null;
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        price: import("@prisma/client-runtime-utils").Decimal;
        stock: number;
        categoryId: string | null;
    })[]>;
    findOne(id: string): Promise<{
        category: {
            id: string;
            name: string;
            slug: string | null;
            isActive: boolean;
            createdAt: Date;
        } | null;
        images: {
            id: string;
            productId: string;
            url: string;
            position: number;
        }[];
    } & {
        description: string | null;
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        price: import("@prisma/client-runtime-utils").Decimal;
        stock: number;
        categoryId: string | null;
    }>;
    update(id: string, dto: UpdateProductDto): Promise<{
        category: {
            id: string;
            name: string;
            slug: string | null;
            isActive: boolean;
            createdAt: Date;
        } | null;
        images: {
            id: string;
            productId: string;
            url: string;
            position: number;
        }[];
    } & {
        description: string | null;
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        price: import("@prisma/client-runtime-utils").Decimal;
        stock: number;
        categoryId: string | null;
    }>;
    remove(id: string): Promise<{
        description: string | null;
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        price: import("@prisma/client-runtime-utils").Decimal;
        stock: number;
        categoryId: string | null;
    }>;
    addImage(productId: string, file: Express.Multer.File): Promise<{
        id: string;
        productId: string;
        url: string;
        position: number;
    }>;
    removeImage(imageId: string): Promise<{
        id: string;
        productId: string;
        url: string;
        position: number;
    }>;
    decrementStock(productId: string, quantity: number): Promise<{
        category: {
            id: string;
            name: string;
            slug: string | null;
            isActive: boolean;
            createdAt: Date;
        } | null;
        images: {
            id: string;
            productId: string;
            url: string;
            position: number;
        }[];
    } & {
        description: string | null;
        id: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        price: import("@prisma/client-runtime-utils").Decimal;
        stock: number;
        categoryId: string | null;
    }>;
}
