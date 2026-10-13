import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Category } from '../categories/category.entity.js';
import { ProductsController } from './products.controller.js';
import { ProductsService } from './products.service.js';
import { ProductImageStorageService } from './product-image-storage.service.js';
import { ProductImage } from './product-image.entity.js';
import { Product } from './product.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product, ProductImage, Category]),
    AuthModule,
  ],
  controllers: [ProductsController],
  providers: [ProductsService, ProductImageStorageService],
  exports: [ProductsService],
})
export class ProductsModule {}
