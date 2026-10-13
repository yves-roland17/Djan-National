import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository, type FindOptionsWhere } from 'typeorm';
import { Product } from '../products/product.entity.js';
import { CustomersService } from '../customers/customers.service.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { Order, OrderStatus } from './order.entity.js';
import { OrderItem } from './order-item.entity.js';
import { WhatsappService } from './whatsapp.service.js';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    private readonly customersService: CustomersService,
    private readonly dataSource: DataSource,
    private readonly whatsappService: WhatsappService,
  ) {}

  async create(dto: CreateOrderDto) {
    return this.dataSource.transaction(async (manager) => {
      const customer = await this.customersService.findOrCreate(
        dto.fullName,
        dto.phone,
        dto.address,
        manager,
      );

      let totalCents = 0;
      const orderItems: OrderItem[] = [];

      for (const item of dto.items) {
        const product = await manager.findOne(Product, {
          where: { id: item.productId },
          lock: { mode: 'pessimistic_write' },
        });
        if (!product) {
          throw new NotFoundException(`Produit ${item.productId} introuvable`);
        }
        if (product.stock < item.quantity) {
          throw new BadRequestException(
            `Stock insuffisant pour "${product.name}"`,
          );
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
      if (!fullOrder) throw new NotFoundException('Commande introuvable');

      return {
        order: fullOrder,
        whatsappLink: this.whatsappService.generateOrderLink(fullOrder),
      };
    });
  }

  findAll(status?: OrderStatus) {
    const where: FindOptionsWhere<Order> = status ? { status } : {};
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
      .getRawOne<{ revenue: string | number | null }>();

    return {
      totalOrders,
      pendingOrders,
      totalRevenue: Number(result?.revenue) || 0,
    };
  }

  async findOne(id: string) {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: { customer: true, items: { product: true } },
    });
    if (!order) throw new NotFoundException('Commande introuvable');
    return order;
  }

  async updateStatus(id: string, status: OrderStatus) {
    const order = await this.findOne(id);
    order.status = status;
    return this.orderRepository.save(order);
  }
}
