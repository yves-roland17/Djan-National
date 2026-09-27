import type { Relation } from 'typeorm';
import { Product } from '../products/product.entity.js';
export declare class Category {
    id: string;
    name: string;
    slug: string | null;
    isActive: boolean;
    products: Relation<Product[]>;
    createdAt: Date;
}
