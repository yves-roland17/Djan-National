import { CreateProductDto } from './dto/create-product.dto.js';
import { QueryProductDto } from './dto/query-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { ProductsService } from './products.service.js';
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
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
    findAll(query: QueryProductDto): import("@prisma/client").Prisma.PrismaPromise<({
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
    findAllForAdmin(query: QueryProductDto): import("@prisma/client").Prisma.PrismaPromise<({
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
    removeImage(imageId: string): Promise<{
        id: string;
        productId: string;
        url: string;
        position: number;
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
    uploadImage(id: string, file: Express.Multer.File | undefined): Promise<{
        id: string;
        productId: string;
        url: string;
        position: number;
    }>;
}
