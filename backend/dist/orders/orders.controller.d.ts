import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto.js';
import { OrderStatus } from './order.entity.js';
import { OrdersService } from './orders.service.js';
export declare class OrdersController {
    private readonly ordersService;
    constructor(ordersService: OrdersService);
    create(dto: CreateOrderDto): Promise<{
        order: import("./order.entity.js").Order;
        whatsappLink: string;
    }>;
    findAll(status?: OrderStatus): Promise<import("./order.entity.js").Order[]>;
    getDashboardStats(): Promise<{
        totalOrders: number;
        pendingOrders: number;
        totalRevenue: number;
    }>;
    findOne(id: string): Promise<import("./order.entity.js").Order>;
    updateStatus(id: string, dto: UpdateOrderStatusDto): Promise<import("./order.entity.js").Order>;
}
