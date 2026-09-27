import type { Relation } from 'typeorm';
import { Order } from '../orders/order.entity.js';
export declare class Customer {
    id: string;
    fullName: string;
    phone: string;
    address: string | null;
    orders: Relation<Order[]>;
}
