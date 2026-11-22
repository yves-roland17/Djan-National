import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto.js';
import { OrderStatus } from '@prisma/client';
import { OrdersService } from './orders.service.js';
export declare class OrdersController {
    private readonly ordersService;
    constructor(ordersService: OrdersService);
    create(dto: CreateOrderDto): Promise<{
        order: {
            items: ({
                product: {
                    description: string | null;
                    id: string;
                    name: string;
                    isActive: boolean;
                    createdAt: Date;
                    price: import("@prisma/client-runtime-utils").Decimal;
                    stock: number;
                    categoryId: string | null;
                };
            } & {
                id: string;
                productId: string;
                quantity: number;
                unitPrice: import("@prisma/client-runtime-utils").Decimal;
                orderId: string;
            })[];
            customer: {
                id: string;
                phone: string;
                fullName: string;
                address: string | null;
            };
        } & {
            id: string;
            createdAt: Date;
            deliveryDetails: string | null;
            comment: string | null;
            status: import("@prisma/client").$Enums.OrderStatus;
            total: import("@prisma/client-runtime-utils").Decimal;
            customerId: string;
        };
        whatsappLink: string;
    }>;
    findAll(status?: OrderStatus): import("@prisma/client").Prisma.PrismaPromise<({
        items: ({
            product: {
                description: string | null;
                id: string;
                name: string;
                isActive: boolean;
                createdAt: Date;
                price: import("@prisma/client-runtime-utils").Decimal;
                stock: number;
                categoryId: string | null;
            };
        } & {
            id: string;
            productId: string;
            quantity: number;
            unitPrice: import("@prisma/client-runtime-utils").Decimal;
            orderId: string;
        })[];
        customer: {
            id: string;
            phone: string;
            fullName: string;
            address: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        deliveryDetails: string | null;
        comment: string | null;
        status: import("@prisma/client").$Enums.OrderStatus;
        total: import("@prisma/client-runtime-utils").Decimal;
        customerId: string;
    })[]>;
    getDashboardStats(): Promise<{
        totalOrders: number;
        pendingOrders: number;
        totalRevenue: number;
    }>;
    findOne(id: string): Promise<{
        items: ({
            product: {
                description: string | null;
                id: string;
                name: string;
                isActive: boolean;
                createdAt: Date;
                price: import("@prisma/client-runtime-utils").Decimal;
                stock: number;
                categoryId: string | null;
            };
        } & {
            id: string;
            productId: string;
            quantity: number;
            unitPrice: import("@prisma/client-runtime-utils").Decimal;
            orderId: string;
        })[];
        customer: {
            id: string;
            phone: string;
            fullName: string;
            address: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        deliveryDetails: string | null;
        comment: string | null;
        status: import("@prisma/client").$Enums.OrderStatus;
        total: import("@prisma/client-runtime-utils").Decimal;
        customerId: string;
    }>;
    updateStatus(id: string, dto: UpdateOrderStatusDto): Promise<{
        items: ({
            product: {
                description: string | null;
                id: string;
                name: string;
                isActive: boolean;
                createdAt: Date;
                price: import("@prisma/client-runtime-utils").Decimal;
                stock: number;
                categoryId: string | null;
            };
        } & {
            id: string;
            productId: string;
            quantity: number;
            unitPrice: import("@prisma/client-runtime-utils").Decimal;
            orderId: string;
        })[];
        customer: {
            id: string;
            phone: string;
            fullName: string;
            address: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        deliveryDetails: string | null;
        comment: string | null;
        status: import("@prisma/client").$Enums.OrderStatus;
        total: import("@prisma/client-runtime-utils").Decimal;
        customerId: string;
    }>;
}
