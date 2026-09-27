import { DataSource, Repository } from 'typeorm';
import { CustomersService } from '../customers/customers.service.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { Order, OrderStatus } from './order.entity.js';
import { WhatsappService } from './whatsapp.service.js';
export declare class OrdersService {
    private readonly orderRepository;
    private readonly customersService;
    private readonly dataSource;
    private readonly whatsappService;
    constructor(orderRepository: Repository<Order>, customersService: CustomersService, dataSource: DataSource, whatsappService: WhatsappService);
    create(dto: CreateOrderDto): Promise<{
        order: Order;
        whatsappLink: string;
    }>;
    findAll(status?: OrderStatus): Promise<Order[]>;
    getDashboardStats(): Promise<{
        totalOrders: number;
        pendingOrders: number;
        totalRevenue: number;
    }>;
    findOne(id: string): Promise<Order>;
    updateStatus(id: string, status: OrderStatus): Promise<Order>;
}
