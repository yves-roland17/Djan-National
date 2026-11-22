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
import { CustomersService } from '../customers/customers.service.js';
import { WhatsappService } from './whatsapp.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { OrderStatus } from '@prisma/client';
let OrdersService = class OrdersService {
    prisma;
    customersService;
    whatsappService;
    constructor(prisma, customersService, whatsappService) {
        this.prisma = prisma;
        this.customersService = customersService;
        this.whatsappService = whatsappService;
    }
    async create(dto) {
        return this.prisma.$transaction(async (tx) => {
            const customer = await this.customersService.findOrCreate(dto.fullName, dto.phone, dto.address, tx);
            let totalCents = 0;
            const orderItems = [];
            for (const item of dto.items) {
                const product = await tx.product.findUnique({
                    where: { id: item.productId },
                });
                if (!product) {
                    throw new NotFoundException(`Produit ${item.productId} introuvable`);
                }
                if (product.stock < item.quantity) {
                    throw new BadRequestException(`Stock insuffisant pour "${product.name}"`);
                }
                const stockUpdate = await tx.product.updateMany({
                    where: { id: product.id, stock: { gte: item.quantity } },
                    data: { stock: { decrement: item.quantity } },
                });
                if (stockUpdate.count === 0) {
                    throw new BadRequestException(`Stock insuffisant pour "${product.name}"`);
                }
                const unitPrice = Number(product.price);
                const orderItem = {
                    productId: product.id,
                    quantity: item.quantity,
                    unitPrice,
                };
                orderItems.push(orderItem);
                totalCents += Math.round(unitPrice * 100) * item.quantity;
            }
            const savedOrder = await tx.order.create({
                data: {
                    customerId: customer.id,
                    items: { create: orderItems },
                    total: totalCents / 100,
                    status: OrderStatus.pending,
                    deliveryDetails: dto.deliveryDetails?.trim() || null,
                    comment: dto.comment?.trim() || null,
                },
                include: { customer: true, items: { include: { product: true } } },
            });
            return {
                order: savedOrder,
                whatsappLink: this.whatsappService.generateOrderLink(savedOrder),
            };
        });
    }
    findAll(status) {
        return this.prisma.order.findMany({
            where: status ? { status } : undefined,
            include: { customer: true, items: { include: { product: true } } },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getDashboardStats() {
        const [totalOrders, pendingOrders] = await Promise.all([
            this.prisma.order.count(),
            this.prisma.order.count({ where: { status: OrderStatus.pending } }),
        ]);
        const result = await this.prisma.order.aggregate({
            where: { status: { not: OrderStatus.cancelled } },
            _sum: { total: true },
        });
        return {
            totalOrders,
            pendingOrders,
            totalRevenue: Number(result._sum.total ?? 0),
        };
    }
    async findOne(id) {
        const order = await this.prisma.order.findUnique({
            where: { id },
            include: { customer: true, items: { include: { product: true } } },
        });
        if (!order)
            throw new NotFoundException('Commande introuvable');
        return order;
    }
    async updateStatus(id, status) {
        await this.findOne(id);
        return this.prisma.order.update({
            where: { id },
            data: { status },
            include: { customer: true, items: { include: { product: true } } },
        });
    }
};
OrdersService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService,
        CustomersService,
        WhatsappService])
], OrdersService);
export { OrdersService };
//# sourceMappingURL=orders.service.js.map