import type { Relation } from 'typeorm';
import { Product } from '../products/product.entity.js';
import { Order } from './order.entity.js';
export declare class OrderItem {
    id: string;
    order: Relation<Order>;
    product: Relation<Product>;
    quantity: number;
    unitPrice: number;
}
