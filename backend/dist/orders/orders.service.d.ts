import { CustomersService } from '../customers/customers.service.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { WhatsappService } from './whatsapp.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { OrderStatus } from '@prisma/client';
export declare class OrdersService {
    private readonly prisma;
    private readonly customersService;
    private readonly whatsappService;
    constructor(prisma: PrismaService, customersService: CustomersService, whatsappService: WhatsappService);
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
    updateStatus(id: string, status: OrderStatus): Promise<{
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
