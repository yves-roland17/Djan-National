import type { Relation } from 'typeorm';
import { Product } from './product.entity.js';
export declare class ProductImage {
    id: string;
    url: string;
    position: number;
    product: Relation<Product>;
}
