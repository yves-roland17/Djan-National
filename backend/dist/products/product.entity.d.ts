import type { Relation } from 'typeorm';
import { Category } from '../categories/category.entity.js';
import { ProductImage } from './product-image.entity.js';
export declare class Product {
    id: string;
    name: string;
    description: string | null;
    price: number;
    stock: number;
    isActive: boolean;
    category: Relation<Category | null>;
    images: Relation<ProductImage[]>;
    createdAt: Date;
}
