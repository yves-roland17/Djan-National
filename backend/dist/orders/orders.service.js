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
import { DataSource, Repository } from 'typeorm';
import { Product } from '../products/product.entity.js';
import { CustomersService } from '../customers/customers.service.js';
import { Order, OrderStatus } from './order.entity.js';
import { OrderItem } from './order-item.entity.js';
import { WhatsappService } from './whatsapp.service.js';
let OrdersService = class OrdersService {
    orderRepository;
    customersService;
    dataSource;
    whatsappService;
    constructor(orderRepository, customersService, dataSource, whatsappService) {
        this.orderRepository = orderRepository;
        this.customersService = customersService;
        this.dataSource = dataSource;
        this.whatsappService = whatsappService;
    }
    async create(dto) {
        return this.dataSource.transaction(async (manager) => {
            const customer = await this.customersService.findOrCreate(dto.fullName, dto.phone, dto.address, manager);
            let totalCents = 0;
            const orderItems = [];
            for (const item of dto.items) {
                const product = await manager.findOne(Product, {
                    where: { id: item.productId },
                    lock: { mode: 'pessimistic_write' },
                });
                if (!product) {
                    throw new NotFoundException(`Produit ${item.productId} introuvable`);
                }
                if (product.stock < item.quantity) {
                    throw new BadRequestException(`Stock insuffisant pour "${product.name}"`);
                }
                product.stock -= item.quantity;
                await manager.save(product);
                const unitPrice = Number(product.price);
                const orderItem = manager.create(OrderItem, {
                    product,
                    quantity: item.quantity,
                    unitPrice,
                });
                orderItems.push(orderItem);
                totalCents += Math.round(unitPrice * 100) * item.quantity;
            }
            const order = manager.create(Order, {
                customer,
                items: orderItems,
                total: totalCents / 100,
                status: OrderStatus.PENDING,
                deliveryDetails: dto.deliveryDetails?.trim() || null,
                comment: dto.comment?.trim() || null,
            });
            const savedOrder = await manager.save(order);
            const fullOrder = await manager.findOne(Order, {
                where: { id: savedOrder.id },
                relations: { customer: true, items: { product: true } },
            });
            if (!fullOrder)
                throw new NotFoundException('Commande introuvable');
            return {
                order: fullOrder,
                whatsappLink: this.whatsappService.generateOrderLink(fullOrder),
            };
        });
    }
    findAll(status) {
        const where = status ? { status } : {};
        return this.orderRepository.find({
            where,
            relations: { customer: true, items: { product: true } },
            order: { createdAt: 'DESC' },
        });
    }
    async getDashboardStats() {
        const [totalOrders, pendingOrders] = await Promise.all([
            this.orderRepository.count(),
            this.orderRepository.count({ where: { status: OrderStatus.PENDING } }),
        ]);
        const result = await this.orderRepository
            .createQueryBuilder('order')
            .select('SUM(order.total)', 'revenue')
            .where('order.status != :cancelled', {
            cancelled: OrderStatus.CANCELLED,
        })
            .getRawOne();
        return {
            totalOrders,
            pendingOrders,
            totalRevenue: Number(result?.revenue) || 0,
        };
    }
    async findOne(id) {
        const order = await this.orderRepository.findOne({
            where: { id },
            relations: { customer: true, items: { product: true } },
        });
        if (!order)
            throw new NotFoundException('Commande introuvable');
        return order;
    }
    async updateStatus(id, status) {
        const order = await this.findOne(id);
        order.status = status;
        return this.orderRepository.save(order);
    }
};
OrdersService = __decorate([
    Injectable(),
    __param(0, InjectRepository(Order)),
    __metadata("design:paramtypes", [Repository,
        CustomersService,
        DataSource,
        WhatsappService])
], OrdersService);
export { OrdersService };
//# sourceMappingURL=orders.service.js.map