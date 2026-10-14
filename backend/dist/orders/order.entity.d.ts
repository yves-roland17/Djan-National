import type { Relation } from 'typeorm';
import { Customer } from '../customers/customer.entity.js';
import { OrderItem } from './order-item.entity.js';
export declare enum OrderStatus {
    PENDING = "pending",
    CONFIRMED = "confirmed",
    DELIVERED = "delivered",
    CANCELLED = "cancelled"
}
export declare class Order {
    id: string;
    customer: Relation<Customer>;
    items: Relation<OrderItem[]>;
    total: number;
    deliveryDetails: string | null;
    comment: string | null;
    status: OrderStatus;
    createdAt: Date;
}
