var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Product } from './product.entity.js';
let ProductImage = class ProductImage {
    id;
    url;
    position;
    product;
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], ProductImage.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", String)
], ProductImage.prototype, "url", void 0);
__decorate([
    Column({ default: 0 }),
    __metadata("design:type", Number)
], ProductImage.prototype, "position", void 0);
__decorate([
    ManyToOne(() => Product, (product) => product.images, {
        onDelete: 'CASCADE',
    }),
    __metadata("design:type", Object)
], ProductImage.prototype, "product", void 0);
ProductImage = __decorate([
    Entity('product_images')
], ProductImage);
export { ProductImage };
//# sourceMappingURL=product-image.entity.js.map